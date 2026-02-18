package Process

import io.minio.MinioClient
import io.minio.GetPresignedObjectUrlArgs
import io.minio.GetObjectArgs
import io.minio.http.Method
import cats.effect.IO
import com.typesafe.config.{Config, ConfigFactory}
import scala.util.{Try, Success, Failure}
import java.io.File


// 配置数据类
case class MinioConfig(
                        endpoint: String,
                        accessKey: String,
                        secretKey: String,
                        bucket: Option[String] = None,
                        urlExpiry: Int = 3600
                      )

// 配置加载器
object ConfigLoader {

  /**
   * 以 IO 的方式读取并解析配置文件，只读取指定文件，不做任何 fallback
   */
  private def loadConfig: IO[Config] = IO.blocking {
    val file = new File("src/resources/application.conf")
    ConfigFactory
      .parseFile(file)  // 只读你的 application.conf
      .resolve()        // 解析 ${…} 占位
  }

  /**
   * 从 application.conf 的 "minio" 段中读取 MinioConfig
   */
  def loadMinioConfig(): IO[MinioConfig] = {
    loadConfig.flatMap { config =>
      IO {
        val minio = config.getConfig("minio")
        MinioConfig(
          endpoint  = minio.getString("endpoint"),
          accessKey = minio.getString("accessKey"),
          secretKey = minio.getString("secretKey"),
          bucket    = Try(minio.getString("bucket")).toOption,
          urlExpiry = Try(minio.getInt("urlExpiry")).getOrElse(3600)
        )
      }
    }.handleErrorWith { ex =>
      IO.raiseError(new RuntimeException(s"Failed to load Minio configuration: ${ex.getMessage}", ex))
    }
  }
}

// MinioService 单例对象
object MinioService {

  // 私有的配置和客户端
  private lazy val configIO: IO[MinioConfig] = ConfigLoader.loadMinioConfig()

  private lazy val clientIO: IO[MinioClient] = {
    configIO.map { config =>
      MinioClient.builder()
        .endpoint(config.endpoint)
        .credentials(config.accessKey, config.secretKey)
        .build()
    }
  }

  // 获取 PUT 预签名 URL（用于上传）
  def getPutPresignedUrl(bucketName: String, objectName: String): IO[String] = {
    for {
      config <- configIO
      client <- clientIO
      expiry <- IO(config.urlExpiry)
      _ <- IO(println(bucketName))
      _ <- IO(println(objectName))
      _ <- IO(println(config.urlExpiry))
      url <- IO {
        val args = GetPresignedObjectUrlArgs.builder()
          .method(Method.PUT)
          .bucket(bucketName)
          .`object`(objectName)
          .expiry(expiry)
          .build()
        client.getPresignedObjectUrl(args)
      }.handleErrorWith { ex =>
        IO.raiseError(new RuntimeException(s"Failed to generate PUT presigned URL: ${ex.getMessage}", ex))
      }
    } yield url
  }

  // 获取 GET 预签名 URL（用于下载）
  def getGetPresignedUrl(bucketName: String, objectName: String): IO[String] = {
    for {
      config <- configIO
      client <- clientIO
      expiry <- IO(config.urlExpiry)
      url <- IO {
        val args = GetPresignedObjectUrlArgs.builder()
          .method(Method.GET)
          .bucket(bucketName)
          .`object`(objectName)
          .expiry(3600)
          .build()
        client.getPresignedObjectUrl(args)
      }.handleErrorWith { ex =>
        IO.raiseError(new RuntimeException(s"Failed to generate PUT presigned URL: ${ex.getMessage}", ex))
      }
    } yield url
  }


  // 可选：测试连接
  def testConnection(): IO[Boolean] = {
    clientIO.flatMap { client =>
      IO {
        client.listBuckets()
        true
      }.handleErrorWith { _ =>
        IO.pure(false)
      }
    }
  }

  // 可选：确保 bucket 存在
  def ensureBucketExists(bucketName: String): IO[Unit] = {
    clientIO.flatMap { client =>
      IO {
        val exists = client.bucketExists(io.minio.BucketExistsArgs.builder().bucket(bucketName).build())
        if (!exists) {
          client.makeBucket(io.minio.MakeBucketArgs.builder().bucket(bucketName).build())
        }
      }.handleErrorWith { ex =>
        IO.raiseError(new RuntimeException(s"Failed to ensure bucket exists: ${ex.getMessage}", ex))
      }
    }
  }





  def getConfig(): IO[MinioConfig] = configIO
  
}