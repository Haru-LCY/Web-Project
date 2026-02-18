package Impl

import APIs.UserService.GetUserInfoMessage
import Objects.OrderService.*
import Utils.OrderManagementProcess.getOrdersList
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import org.joda.time.DateTime
import cats.implicits.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.UserService.UserRole
import Objects.OrderService.{Order, OrderStatus}
import Utils.OrderManagementProcess

case class GetOrdersListMessagePlanner(
                                        userToken: String,
                                        statuses: Option[List[OrderStatus]] = None,
                                        fromDate: Option[DateTime] = None,
                                        toDate: Option[DateTime] = None,
                                        sortBy: Option[String] = Some("order_id"),
                                        sortOrder: Option[String] = Some("DESC"),
                                        override val planContext: PlanContext
                                      ) extends Planner[List[Order]] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using pc: PlanContext): IO[List[Order]] = {
    for {
      _ <- IO(logger.info("步驟 1: 開始執行獲取訂單列表計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份"))
      user <- GetUserInfoMessage(userToken).send // 獲取使用者資訊
      _ <- IO(logger.info(s"用戶身份驗證成功: userID=${user.userID}, role=${user.role}"))

      // Step 1.2: Validate sort parameters
      validSortBy <- IO(sortBy.getOrElse("order_id"))
      validSortOrder <- IO(sortOrder.getOrElse("DESC"))

      _ <- IO(logger.info(s"步驟 1.2: 排序參數驗證完成 - sortBy=${validSortBy}, sortOrder=${validSortOrder}"))

      // Step 1.3: Log filter parameters
      _ <- IO(logger.info(s"步驟 1.3: 篩選參數 - statuses=${statuses}, fromDate=${fromDate}, toDate=${toDate}"))

      // Step 2: Role-based access control logging
      _ <- user.role match {
        case UserRole.Buyer =>
          IO(logger.info("買家身份：將只顯示用戶自己的訂單"))
        case UserRole.Rider =>
          IO(logger.info("騎手身份：將顯示可接受的訂單和已分配的訂單"))
        case UserRole.Store =>
          IO(logger.info("商戶身份：將顯示所有訂單"))
        case _ =>
          IO.raiseError(new IllegalArgumentException(s"不支持的用戶角色: ${user.role}"))
      }

      _ <- IO(logger.info(s"步驟 3: 開始調用訂單管理過程以獲取訂單列表"))

      // Call the actual get orders list logic from OrderManagementProcess
      orders <- OrderManagementProcess.getOrdersList(
        userID = user.userID,
        userRole = user.role,
        statuses = statuses,
        fromDate = fromDate,
        toDate = toDate,
        sortBy = validSortBy,
        sortOrder = validSortOrder
      ).handleErrorWith { error =>
        val errorMessage = s"獲取訂單列表時發生不可預期的錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }

      _ <- IO(logger.info(s"步驟 3.1: 訂單管理過程執行完畢，獲取到 ${orders.length} 個訂單"))

      // Step 4: Log summary based on user role
      _ <- user.role match {
        case UserRole.Buyer =>
          IO(logger.info(s"為買家 ${user.userID} 返回 ${orders.length} 個個人訂單"))
        case UserRole.Rider =>
          val assignedCount = orders.count(_.riderID.contains(user.userID))
          val availableCount = orders.count(_.riderID.isEmpty)
          IO(logger.info(s"為騎手 ${user.userID} 返回 ${orders.length} 個訂單：${assignedCount} 個已分配，${availableCount} 個可接受"))
        case UserRole.Store =>
          IO(logger.info(s"為商戶 ${user.userID} 返回 ${orders.length} 個訂單"))
        case _ => IO.unit
      }

    } yield orders
  }
}
