package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Objects.CakeService.CartItem
import Utils.CakeManagementProcess
import Utils.CakeManagementProcess.{getAllCakes, getCartByUser}
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import org.slf4j.LoggerFactory


case class GetCartMessagePlanner(
                                              userToken: String,
                                              override val planContext: PlanContext
                                            ) extends Planner[List[CartItem]] {

  private val logger = LoggerFactory.getLogger(this.getClass.getName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[List[CartItem]] = {
    for {
      // Step 1: 验证用户身份并从 userToken 解析 userID
      _ <- IO(logger.info(s"开始验证用户身份，userToken=${userToken}"))
      user <- GetUserInfoMessage(userToken).send
      _ <- IO(println(user))
      _ <- IO(println(user.userID))
      user_id = user.userID

      result <- getCartByUser(user_id)

    } yield result

  }
}
  
