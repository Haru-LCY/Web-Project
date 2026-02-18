package Impl


import APIs.UserService.GetUserInfoMessage
import cats.effect.IO
import org.slf4j.LoggerFactory
import Objects.UserService.UserRole
import Common.API.{PlanContext, Planner}
import io.circe.*
import io.circe.generic.auto.*
import cats.implicits.*
import Process.MinioService

case class UpdateCakeAvatarPlanner(
                                       userToken: String,
                                       productID: String,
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
      _ <- if(user.role != UserRole.Store){
        val errorMessage = s"[Error] Token验证失败: ${userToken}, 错误信息: 你不是商家"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      }else{
        IO.unit
      }
      url <- MinioService.getPutPresignedUrl("cakepic", productID)
    } yield url
  }
}