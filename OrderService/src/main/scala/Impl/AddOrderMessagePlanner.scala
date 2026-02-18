package Impl


import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import Utils.OrderManagementProcess.createOrder
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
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
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Objects.OrderService.{OrderItem, OrderResponse, OrderStatus}
import Objects.UserService.Address
import Objects.UserService.UserRole
import Utils.PriceComputationProcess.computePrice

case class AddOrderMessagePlanner(
                                   userToken: String,
                                   items: List[OrderItem],
                                   address: Address,
                                   override val planContext: PlanContext
                                 ) extends Planner[OrderResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[OrderResponse] = {
    for {
      user <- GetUserInfoMessage(userToken).send
      _ <- if (user.role != UserRole.Buyer) {
        IO.raiseError(new IllegalArgumentException(s"权限不足：您的身份是 ${user.role}，不是买家"))
      } else {
        IO(logger.info("身份验证成功，使用者是买家"))
      }
      buyerID <- IO.pure(user.userID)
//      items_converted = convertOrderItemsToTuples(items)

      // --- 从这里开始修改 ---

      // 1. 正确接收 computePrice 返回的 (商品总价, 运费)
      (itemsTotal, deliveryFee) <- computePrice(items, address)

      // 2. 计算最终总价 (商品总价 + 运费)
      finalTotalPrice = itemsTotal + deliveryFee

      _ <- IO(logger.info(s"价格计算完成：商品总价=$itemsTotal, 运费=$deliveryFee, 最终总价=$finalTotalPrice"))

      // 3. 将正确的运费和最终总价传入 createOrder
      _ <- IO(logger.info("插入订单信息到数据库"))
      orderID <- createOrder(buyerID, items, address, deliveryFee, finalTotalPrice, None, OrderStatus.PendingPayment)

      // --- 修改结束 ---

      _ <- IO(logger.info(s"订单创建成功，orderID: ${orderID}"))
    } yield OrderResponse(orderID)
  }

//  private def convertOrderItemsToTuples(items: List[OrderItem]): List[OrderItem] = {
//    items.map { item =>
//      (item.productID, item.name, item.price, item.number)
//    }
//  }
}