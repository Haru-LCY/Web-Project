package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.OrderService.{AfterSalesResponse, AfterSalesStatus}
import Objects.OrderService.Order
import Objects.UserService.UserRole
import Utils.OrderManagementProcess
import Utils.OrderManagementProcess.{getAftersalesInfoByOrderId, getAllAftersalesInfo, getOrderInfo}
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import io.circe.syntax.*
import org.joda.time.DateTime
import org.slf4j.LoggerFactory

case class UpdateAfterSalesMessagePlanner(
                                           userToken: String,
                                           orderID: String,
                                           seller_feedback: String,
                                           status: AfterSalesStatus,
                                           override val planContext: PlanContext
                                         ) extends Planner[String] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using pc: PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info("步驟 1: 開始執行售後資訊更新計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份"))
      user <- GetUserInfoMessage(userToken).send

      // --- 核心修改部分 ---
      // 步驟 1.2: 根據用戶角色檢查權限，僅驗證是否為店家
      _ <- user.role match {

        // 案例一: 角色是店家，授權通過
        case UserRole.Store =>
          IO(logger.info(s"用戶 ${user.userID} 的身份為店家，權限驗證通過。"))

        // 案例二: 其他所有非店家角色，拒絕操作
        case _ =>
          IO(logger.warn(s"拒絕操作：用戶 ${user.userID} 的身份為 ${user.role}，不是店家。")) *>
            IO.raiseError(new IllegalArgumentException(s"權限不足：此操作僅限店家執行。"))
      }
      // --- 核心修改結束 ---

      _ <- IO(logger.info(s"步驟 2: 權限驗證通過，開始調用售後管理過程更新訂單，ID: ${orderID}"))
      updateMessage <- OrderManagementProcess.updateAfterSalesInfo(
        orderID = orderID,
        seller_feedback = seller_feedback,
        newStatus = status
      ).handleErrorWith { error =>
        val errorMessage = s"更新售後資訊時發生不可預期的錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }
      _ <- IO(logger.info(s"步驟 2.1: 售後管理過程執行完畢，結果: ${updateMessage}"))

    } yield updateMessage
  }
}

