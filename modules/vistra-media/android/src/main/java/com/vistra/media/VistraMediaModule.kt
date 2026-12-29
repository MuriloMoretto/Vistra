package com.vistra.media

import android.content.ContentResolver
import android.net.Uri
import android.provider.MediaStore
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.security.MessageDigest
import java.util.concurrent.Callable
import java.util.concurrent.Executors

/** Leituras rápidas da galeria que as bibliotecas do Expo não oferecem. Só lê: não altera nem apaga. */
class VistraMediaModule : Module() {
  private val resolver: ContentResolver
    get() = appContext.reactContext?.contentResolver ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("VistraMedia")

    AsyncFunction("getSizes") {
      return@AsyncFunction querySizes()
    }

    AsyncFunction("readHeads") { uris: List<String>, length: Int ->
      return@AsyncFunction readHeads(uris, length)
    }
  }

  /**
   * Tamanho de todas as fotos e vídeos, em uma única consulta ao índice do Android. Devolve uma
   * lista plana: id, tamanho, id, tamanho... É bem mais leve que um objeto por arquivo.
   */
  private fun querySizes(): DoubleArray {
    val columns = MediaStore.Files.FileColumns._ID to MediaStore.Files.FileColumns.SIZE
    val types = listOf(
      MediaStore.Files.FileColumns.MEDIA_TYPE_IMAGE,
      MediaStore.Files.FileColumns.MEDIA_TYPE_VIDEO
    )
    val cursor = resolver.query(
      MediaStore.Files.getContentUri("external"),
      arrayOf(columns.first, columns.second),
      "${MediaStore.Files.FileColumns.MEDIA_TYPE} IN (${types.joinToString()})",
      null,
      null
    ) ?: return DoubleArray(0)

    return cursor.use {
      val result = DoubleArray(it.count * 2)
      var next = 0
      while (it.moveToNext() && next < result.size) {
        result[next] = it.getLong(0).toDouble()
        result[next + 1] = it.getLong(1).toDouble()
        next += 2
      }
      result.copyOf(next)
    }
  }

  /** Hash do começo de cada arquivo, na mesma ordem. Fica vazio para o que não puder ser lido. */
  private fun readHeads(uris: List<String>, length: Int): List<String> {
    val contentResolver = resolver
    val pool = Executors.newFixedThreadPool(THREADS)
    try {
      return pool
        .invokeAll(uris.map { uri -> Callable { readHead(contentResolver, uri, length) } })
        .map { it.get() }
    } finally {
      pool.shutdown()
    }
  }

  private fun readHead(contentResolver: ContentResolver, uri: String, length: Int): String {
    return try {
      contentResolver.openInputStream(Uri.parse(uri))?.use { stream ->
        val digest = MessageDigest.getInstance("SHA-256")
        val buffer = ByteArray(8192)
        var remaining = length
        while (remaining > 0) {
          val read = stream.read(buffer, 0, minOf(buffer.size, remaining))
          if (read < 0) break
          digest.update(buffer, 0, read)
          remaining -= read
        }
        digest.digest().joinToString("") { byte -> "%02x".format(byte) }
      } ?: ""
    } catch (e: Exception) {
      ""
    }
  }

  companion object {
    /** Abrir um arquivo é o que mais demora, então vários são abertos ao mesmo tempo. */
    private const val THREADS = 4
  }
}
