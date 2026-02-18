package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import Objects.OrderService.Order
import Utils.OrderManagementProcess.{getAftersalesInfoByOrderId, getAllAftersalesInfo, getOrderInfo}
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
import Objects.OrderService.AfterSalesResponse
import Objects.UserService.UserRole
import Utils.OrderManagementProcess

case class GetAfterSalesMessagePlanner(
                                        userToken: String,
                                        orderID: String,
                                        override val planContext: PlanContext
                                      ) extends Planner[List[AfterSalesResponse]] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using pc: PlanContext): IO[List[AfterSalesResponse]] = {
    for {
      _ <- IO(logger.info(s"步驟 1: 開始執行獲取訂單 ${orderID} 的售後資訊計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份"))
      user <- GetUserInfoMessage(userToken).send

      _ <- IO(logger.info("步驟 2: 驗證用戶訪問權限"))
      // -- start of modification --
//      _ <- user.role match {
//        case UserRole.Store | UserRole.Buyer =>
//          IO(logger.info(s"用戶身份 ${user.role} 驗證成功，可以查看訂單 ${orderID} 的售後資訊"))
//
//        case UserRole.Rider =>
//          IO.raiseError(new IllegalArgumentException(s"權限不足：您的身份是 ${user.role}，無法執行此操作"))
//
//        case _ =>
//          IO.raiseError(new IllegalArgumentException(s"權限不足：未知用戶角色 ${user.role}"))
//      }
      // -- end of modification --

      _ <- IO(logger.info(s"步驟 3: 開始根據訂單ID ${orderID} 獲取售後詳細資訊"))

      aftersalesList <- getAftersalesInfoByOrderId(orderID).handleErrorWith { error =>
        val errorMessage = s"查詢訂單 ${orderID} 的售後資訊時發生錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }

      _ <- IO(logger.info(s"步驟 4: 成功獲取訂單 ${orderID} 的 ${aftersalesList.length} 條售後資訊"))

    } yield aftersalesList
  }
}