package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Objects.OrderService.OrderStatus
import Objects.UserService.{Address, UserRole}
import Utils.OrderManagementProcess
import Utils.OrderManagementProcess.{getOrderInfo, updateOrderInfo}
import Utils.PriceComputationProcess.computePrice
import cats.effect.IO
import cats.implicits.*
import io.circe.generic.auto.*
import org.slf4j.LoggerFactory

case class UpdateOrderInfoMessagePlanner(
                                          userToken: String,
                                          orderID: String,
                                          newAddress: Option[Address]= None,
                                          newRiderID: Option[String]= None,
                                          newStatus: Option[OrderStatus]= None,
                                          override val planContext: PlanContext
                                        ) extends Planner[String] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using pc: PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info("步驟 1: 開始執行订单資訊更新計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份"))
      user <- GetUserInfoMessage(userToken).send

      _ <- IO(logger.info("步驟 1.2: 獲取當前訂單信息"))
      currentOrder <- OrderManagementProcess.getOrderInfo(orderID)

      // --- 核心修改部分 ---
      // 步驟 1.3: 根據用戶角色和訂單狀態，檢查權限並決定最終要更新的RiderID
      riderIdForUpdate <- user.role match {

        // 案例一: 處理騎手的操作
        case UserRole.Rider =>
          // 關鍵邏輯：檢查當前訂單的riderID是否為空，來判斷是「接單」還是「更新」
          if (currentOrder.riderID.forall(_.isEmpty)) {
            // 場景A: 接單 (因為訂單的 riderID 是空的)
            for {
              _ <- IO(logger.info(s"騎手 ${user.userID} 正在接受訂單 ${orderID}"))
              _ <- if (newAddress.isDefined) {
                IO.raiseError(new IllegalArgumentException("騎手無法在接單時修改配送地址"))
              } else IO.unit
              // 權限檢查通過，設定 rider_id 為當前騎手的 user.userID
            } yield Some(user.userID)
          } else {
            // 場景B: 更新已分配的訂單
            for {
              _ <- IO(logger.info(s"騎手 ${user.userID} 正在更新已分配的訂單 ${orderID}"))
              // 驗證操作者是否就是被指派的騎手
              _ <- if (!currentOrder.riderID.contains(user.userID)) {
                IO.raiseError(new IllegalArgumentException(s"權限不足：您不是訂單 ${orderID} 的配送騎手"))
              } else IO.unit
              _ <- if (newAddress.isDefined) {
                IO.raiseError(new IllegalArgumentException("騎手無法修改配送地址"))
              } else IO.unit
              // 在此情況下，不改變現有的 rider_id
            } yield currentOrder.riderID
          }

        // 案例二: 買家操作
        case UserRole.Buyer =>
          for {
            _ <- IO(logger.info(s"買家 ${user.userID} 正在操作訂單 ${orderID}"))
            _ <- if (currentOrder.buyerID != user.userID) {
              IO.raiseError(new IllegalArgumentException(s"權限不足：您不是訂單 ${orderID} 的擁有者"))
            } else IO.unit
            _ <- if (newRiderID.isDefined) {
              IO.raiseError(new IllegalArgumentException("買家無法修改騎手分配"))
            } else IO.unit
          } yield None

        // 案例三: 店家操作
        case UserRole.Store =>
          IO(logger.info("商戶身份驗證成功，可以修改所有訂單信息"))
            .as(newRiderID)

        // 其他角色
        case _ =>
          IO.raiseError(new IllegalArgumentException(s"權限不足：您的身份 ${user.role} 無法更新訂單"))
      }
      // --- 核心修改結束 ---

      // 步驟 2: 如果地址變更，重新計算價格 (此部分邏輯不變)
      (newDeliveryFee, newTotalPrice) <- newAddress match {
        case Some(address) =>
          for {
            _ <- IO(logger.info("步驟 2.1: 地址已更改，重新計算配送費和總價"))
            (itemsTotal, deliveryFee) <- computePrice(currentOrder.items, address)
            totalPrice = itemsTotal + deliveryFee
            _ <- IO(logger.info(s"重新計算結果: 商品總價=${itemsTotal}, 配送費=${deliveryFee}, 總價=${totalPrice}"))
          } yield (Some(deliveryFee), Some(totalPrice))
        case None =>
          IO.pure((None, None))
      }

      _ <- IO(logger.info(s"步驟 3: 開始調用訂單管理過程以更新訂單資訊，ID: ${orderID}"))
      updateMessage <- OrderManagementProcess.updateOrderInfo(
        orderID = orderID,
        newAddress = newAddress,
        newDeliveryFee = newDeliveryFee,
        newTotalPrice = newTotalPrice,
        newRiderID = riderIdForUpdate,
        newStatus = newStatus
      ).handleErrorWith { error =>
        val errorMessage = s"更新訂單時發生不可預期的錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }
      _ <- IO(logger.info(s"步驟 3.1: 訂單管理過程執行完畢，結果: ${updateMessage}"))

    } yield updateMessage
  }
}