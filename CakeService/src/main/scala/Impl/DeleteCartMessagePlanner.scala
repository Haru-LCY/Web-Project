package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Utils.CakeManagementProcess
import Utils.CakeManagementProcess.{deleteCartItem, getAllCakes, getCartByUser}
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import org.slf4j.LoggerFactory


case class DeleteCartMessagePlanner(
                                  userToken: String,
                                  productID: String,
                                  override val planContext: PlanContext
                                ) extends Planner[String] {

  private val logger = LoggerFactory.getLogger(this.getClass.getName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[String] = {
    for {
      // Step 1: 验证用户身份并从 userToken 解析 userID
      _ <- IO(logger.info(s"开始验证用户身份，userToken=${userToken}"))
      user <- GetUserInfoMessage(userToken).send
      _ <- IO(println(user))
      _ <- IO(println(user.userID))
      user_id = user.userID

      result <- deleteCartItem(user_id, productID)

    } yield result

  }

}