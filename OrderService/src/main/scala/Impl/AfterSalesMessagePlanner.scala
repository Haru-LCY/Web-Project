package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.ServiceUtils.schemaName
import Objects.OrderService.{AfterSalesResponse, AfterSalesStatus} // Make sure AfterSalesStatus enum is imported
import Objects.OrderService.OrderStatus // Make sure OrderStatus enum is imported
import Objects.UserService.UserRole
import cats.effect.IO
import io.circe.generic.auto.*
import org.slf4j.LoggerFactory
import java.util.UUID

case class AfterSalesMessagePlanner(
                                     userToken: String,
                                     orderID: String,
                                     buyerFeedback: String,
                                     override val planContext: PlanContext
                                   ) extends Planner[AfterSalesResponse] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[AfterSalesResponse] = {
    for {
      // 1. 获取用户信息并验证角色
      user <- GetUserInfoMessage(userToken).send
      _ <- IO.raiseWhen(user.role != UserRole.Buyer)(
        new IllegalArgumentException(s"权限不足：您的身份是 ${user.role}，不是买家")
      )
      buyerID = user.userID
      _ <- IO(logger.info(s"身份验证成功，买家ID: $buyerID 开始为订单 $orderID 申请售后"))

      // 2. 查询并验证订单信息
      orderExists <- readDBBoolean(
        s"""
          SELECT EXISTS (
            SELECT 1 FROM "${schemaName}"."order_table"
            WHERE order_id = ? AND buyer_id = ?
          )
        """,
        List(SqlParameter("String", orderID), SqlParameter("String", buyerID))
      )
      _ <- IO.raiseUnless(orderExists)(
        new NoSuchElementException(s"订单号 ${orderID} 不存在或您无权操作该订单。")
      )

      // 3. 检查订单状态是否允许申请售后（例如，必须是“已完成”状态）
      orderStatus <- readDBString(
        s"""SELECT status FROM "${schemaName}"."order_table" WHERE order_id = ?""",
        List(SqlParameter("String", orderID))
      )
      // FIX 1: Compare the string from DB with the enum's string representation
      _ <- IO.raiseWhen(orderStatus != OrderStatus.Completed.toString)(
        new IllegalStateException(s"只有'${OrderStatus.Completed}'的订单才能申请售后，当前订单状态: $orderStatus")
      )
      _ <- IO(logger.info("订单状态验证通过。"))

      // 4. 检查是否已经存在该订单的售后申请
      aftersalesExists <- readDBBoolean(
        s"""SELECT EXISTS(SELECT 1 FROM "${schemaName}"."aftersales_table" WHERE order_id = ?)""",
        List(SqlParameter("String", orderID))
      )
      _ <- IO.raiseWhen(aftersalesExists)(
        new IllegalStateException(s"订单 ${orderID} 已有售后申请，请勿重复提交。")
      )
      _ <- IO(logger.info(s"订单 ${orderID} 无现有售后记录，可以创建新的售后申请。"))

      // 5. 创建新的售后记录
      aftersalesID = UUID.randomUUID().toString
      initialStatus = AfterSalesStatus.Pending // This is an enum object
      _ <- writeDB(
        s"""
          INSERT INTO "${schemaName}"."aftersales_table" (aftersales_id, order_id, buyer_id, buyer_feedback, status)
          VALUES (?, ?, ?, ?, ?)
        """,
        List(
          SqlParameter("String", aftersalesID),
          SqlParameter("String", orderID),
          SqlParameter("String", buyerID),
          SqlParameter("String", buyerFeedback),
          // FIX 2: Convert the enum object to a string for the database
          SqlParameter("String", initialStatus.toString)
        )
      )
      _ <- IO(logger.info(s"成功插入售后记录到数据库，售后ID: $aftersalesID"))

      // 6. 更新原订单的状态为“售后中”
      _ <- writeDB(
        s"""UPDATE "${schemaName}"."order_table" SET status = ? WHERE order_id = ?""",
        List(
          // FIX 3: Convert the enum object to a string for the database
          SqlParameter("String", OrderStatus.AfterSales.toString),
          SqlParameter("String", orderID)
        )
      )
      _ <- IO(logger.info(s"已将订单 ${orderID} 的状态更新为'${OrderStatus.AfterSales}'"))

      // 7. 返回成功响应
    } yield AfterSalesResponse(aftersales_id = aftersalesID, order_id = orderID,
      buyer_id = buyerID, // You had this variable
      buyer_feedback = buyerFeedback, // This was an input
      seller_feedback = None, // Seller feedback is initially empty
      status = initialStatus)
  }
}