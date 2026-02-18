package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.CakeService.Cake
import Objects.UserService.{User, UserRole}
import Utils.CakeManagementProcess.{addCake, addToCart}
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import io.circe.syntax.*
import org.joda.time.DateTime
import org.slf4j.LoggerFactory

case class AddCartMessagePlanner(
                                  userToken: String,
                                  productID: String,
                                  override val planContext: PlanContext
                                ) extends Planner[String] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[String] = {
    for {
      // Step 1: 验证用户身份并从 userToken 解析 userID
      _ <- IO(logger.info(s"开始验证用户身份，userToken=${userToken}"))
      user <- GetUserInfoMessage(userToken).send
      _ <- IO(println(user))
      _ <- IO(println(user.userID))
      user_id = user.userID

      result <- addItemToUserCart(user_id, productID)

    } yield result

  }

  /**
   * 将商品加入用户的购物车。
   * 这对应于 DeleteContactAddressMessagePlanner 中的 `deleteAddressRecord` 方法。
   * 这是核心的业务操作。
   */
  private def addItemToUserCart(userID: String, productID: String)(using PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info(s"调用 addToCart(userID=${userID}, productID=${productID}) 将商品加入购物车"))
      addResult <- addToCart(productID, userID)
      resultMessage = if (addResult == "添加成功") {
        logger.info(s"商品成功加入购物车，userID=${userID}, productID=${productID}")
        "添加成功"
      } else {
        logger.error(s"商品加入购物车失败，userID=${userID}, productID=${productID}, reason=${addResult}")
        "添加失败" // 或可以返回更详细的错误信息 addResult
      }
    } yield resultMessage
  }
}