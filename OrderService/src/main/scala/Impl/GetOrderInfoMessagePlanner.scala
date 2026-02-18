package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import Objects.OrderService.Order
import Utils.OrderManagementProcess.getOrderInfo
import cats.effect.IO
import io.circe.Json
import io.circe.syntax.*
import org.slf4j.LoggerFactory
import org.joda.time.DateTime
import cats.implicits.*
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
import Objects.UserService.UserRole
import Utils.OrderManagementProcess

case class GetOrderInfoMessagePlanner(
                                     userToken: String,
                                     orderID: String,
                                     override val planContext: PlanContext
                                   ) extends Planner[Order] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using pc: PlanContext): IO[Order] = {
    for {
      _ <- IO(logger.info("步驟 1: 開始執行訂單資訊獲取計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份"))
      user <- GetUserInfoMessage(userToken).send // 獲取使用者資訊

      _ <- IO(logger.info(s"步驟 2: 開始獲取訂單詳細信息，orderID: ${orderID}"))
      order <- OrderManagementProcess.getOrderInfo(orderID).handleErrorWith { error =>
        val errorMessage = s"查詢訂單資訊時發生錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }

      _ <- IO(logger.info("步驟 2.1: 驗證用戶訪問權限"))
      _ <- user.role match {
        case UserRole.Buyer =>
          // 買家只能查看自己的訂單
          if (order.buyerID == user.userID) {
            IO(logger.info("買家身份驗證成功，可以查看自己的訂單"))
          } else {
            IO.raiseError(new IllegalArgumentException(s"權限不足：買家只能查看自己的訂單"))
          }
        
        case UserRole.Rider =>
          // 騎手只能查看自己配送的訂單
          if (order.riderID.contains(user.userID)) {
            IO(logger.info("騎手身份驗證成功，可以查看自己配送的訂單"))
          } else {
            IO.raiseError(new IllegalArgumentException(s"權限不足：騎手只能查看自己配送的訂單"))
          }
        
        case UserRole.Store =>
          // 商戶可以查看所有訂單
          IO(logger.info("商戶身份驗證成功，可以查看所有訂單"))
        
        case _ =>
          IO.raiseError(new IllegalArgumentException(s"權限不足：未知用戶角色 ${user.role}"))
      }

      _ <- IO(logger.info(s"步驟 3: 成功獲取訂單資訊，orderID: ${order.orderID}"))

    } yield order
  }
}
