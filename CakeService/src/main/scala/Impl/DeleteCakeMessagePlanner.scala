package Impl


import APIs.UserService.GetUserInfoMessage
import Utils.CakeManagementProcess.deleteCake
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.generic.auto.*
import Common.API.{PlanContext, Planner}
import Objects.UserService.UserRole
import Utils.CakeManagementProcess

case class DeleteCakeMessagePlanner(
                                     userToken: String,
                                     productID: String,
                                     override val planContext: PlanContext
                                   ) extends Planner[String] { // <-- 修改點 1: 返回類型改為 String，代表操作結果訊息

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  /**
   * 實作 Planner 的主要方法
   * 1. 驗證使用者權限
   * 2. 執行刪除操作
   */
  override def plan(using pc: PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info(s"[DeleteCakeMessagePlanner] 開始執行蛋糕刪除計畫，productID: ${productID}"))

      // 步驟 1: 驗證使用者身份是否為【商戶】(參考您的範例)
      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份是否為【商戶】"))
      user <- GetUserInfoMessage(userToken).send
      _ <- if (user.role != UserRole.Store) {
        val errorMsg = s"權限不足：您的身份是 ${user.role}，不是商戶"
        logger.error(errorMsg)
        IO.raiseError(new IllegalArgumentException(errorMsg))
      } else {
        IO(logger.info("身份驗證成功，使用者是商戶"))
      }

      // 步驟 2: 呼叫內部方法執行刪除
      result <- deleteCake(productID)

    } yield result
  }
}

