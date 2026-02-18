package Impl


import APIs.UserService.GetUserInfoMessage
import cats.effect.IO
import org.slf4j.LoggerFactory
import Utils.UserManagementProcess.{ExtractUserID, getUserInfo, updateUser}
import Common.API.{PlanContext, Planner}
import io.circe.*
import io.circe.generic.auto.*
import cats.implicits.*
import Process.MinioService

import java.util.UUID

case class ConfirmAvatarPlanner(
                                       userToken: String, url: String
                                     ) extends Planner[String] {

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using planContext: PlanContext): IO[String] = {
    for {
      // 显示当前配置
      config <- MinioService.getConfig()
      _ <- IO.println(s"Using Minio at: ${config.endpoint}")

      user <- GetUserInfoMessage(userToken).send.handleErrorWith(error => {
        val errorMessage = s"[Error] Token验证失败: ${userToken}, 错误信息: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      })
      user_id <- IO(user.userID)
      token <- extractAvatarName(url)
      _ <- updateUser(userID = user_id, newUsername = None, newPhoneNumber = None, newAvatar = Some(token))
      url <- extractUrl(url)
      _ <- IO(logger.info(s"$url"))
      _ <- IO(logger.info(s"$token"))
    } yield url
  }

  private def extractAvatarName(url: String): IO[String] = {
    val AvatarRegex = """.*/avatar/([^?]+).*""".r
    url match {
      case AvatarRegex(name) => IO.pure(name)
      case _ => {
        val errorMessage = s"[Error] 链接解析失败: ${url}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      }
    }
  }
  private def extractUrl(url: String): IO[String] = {
    val AvatarRegex = """(.*/avatar/[^?]+).*""".r
    url match {
      case AvatarRegex(name) => IO.pure(name)
      case _ => {
        val errorMessage = s"[Error] 链接解析失败: ${url}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      }
    }
  }

}