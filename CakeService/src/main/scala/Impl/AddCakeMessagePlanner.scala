package Impl

import Objects.CakeService.Cake
import Utils.CakeManagementProcess.addCake
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import cats.effect.IO
import org.slf4j.LoggerFactory
import org.joda.time.DateTime
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import cats.implicits.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import org.joda.time.DateTime
import cats.implicits.*
import Common.DBAPI.*
import Common.API.{PlanContext, Planner}
import cats.effect.IO
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.UserService.User
import cats.implicits.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import APIs.UserService.GetUserInfoMessage
import Objects.UserService.UserRole
import Objects.UserService.User

case class AddCakeMessagePlanner(
  userToken: String,
  name: String,
  description: String,
  price: Double,
//  images: List[String],
  override val planContext: PlanContext
 ) extends Planner[String]{
  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)
  
  override def plan(using pc: PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info(s"檢測身份是否爲【商戶】"))
      user <- GetUserInfoMessage(userToken).send
      _ <- IO(println(user))
      _ <- IO(println(user.role))
      _ <- IO(println(UserRole.Store))
      _ <- if (user.role != UserRole.Store) IO.raiseError(new IllegalArgumentException(s"你不是商戶")) else IO.unit
      _ <- IO(logger.info(s"创建蛋糕 ${name}"))
      cakeID <- addNewCake(name, description, price)
      _ <- IO(logger.info(s"蛋糕 ${name} 创建成功, 返回的蛋糕ID: ${cakeID}"))
      
    } yield cakeID
  }
  
  private def addNewCake(name: String, description: String, price: Double)(using PlanContext): IO[String] = {
    for {
      result <- addCake(name, description, price).attempt
      cakeID <- result match {
        case Right(id) =>
          IO(logger.info(s"蛋糕创建成功: cakeID=${id}")) *> IO.pure(id)
        case Left(e) =>
          val errorMsg = s"蛋糕创建失败，错误信息: ${e.getMessage}"
          IO(logger.error(errorMsg)) *> IO.raiseError(new Exception("创建失败，请检查蛋糕名称是否已存在或参数是否正确。"))
      }
    } yield cakeID
  }
}
