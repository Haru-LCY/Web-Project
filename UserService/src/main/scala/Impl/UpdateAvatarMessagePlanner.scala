package Impl


import cats.effect.IO
import org.slf4j.LoggerFactory
import Utils.UserManagementProcess.{ExtractUserID, getUserInfo}
import Common.API.{PlanContext, Planner}
import io.circe.*
import io.circe.generic.auto.*
import cats.implicits.*
import Process.MinioService

import java.util.UUID

case class UpdateAvatarMessagePlanner(
                                       userToken: String
                                    ) extends Planner[String] {

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using planContext: PlanContext): IO[String] = {
    for {
      // 显示当前配置
      config <- MinioService.getConfig()
      _ <- IO.println(s"Using Minio at: ${config.endpoint}")
      _ <- IO.println(s"Token ${userToken}")
      user <- ExtractUserID(userToken)

      token <- IO(UUID.randomUUID().toString)
      url <- MinioService.getPutPresignedUrl("avatar", token)
    } yield url
  }
}