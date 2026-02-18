package Impl


import APIs.UserService.GetUserInfoMessage
import Objects.CakeService.*
import Utils.CakeManagementProcess.updateCake
import Common.API.{PlanContext, Planner}
import cats.effect.IO
import org.slf4j.LoggerFactory
import io.circe.*
import io.circe.generic.auto.*
import Objects.UserService.UserRole
import Utils.CakeManagementProcess

case class UpdateCakeInfoMessagePlanner(
                                         userToken: String,
                                         productID: String,
                                         newName: Option[String],
                                         newDescription: Option[String],
                                         newPrice: Option[Double],
                                         override val planContext: PlanContext
                                       ) extends Planner[String] {

  private val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using pc: PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info("步驟 1: 開始執行蛋糕資訊更新計畫"))

      _ <- IO(logger.info("步驟 1.1: 檢查使用者身份是否為【商戶】"))
      user <- GetUserInfoMessage(userToken).send // 獲取使用者資訊
      _ <- if (user.role != UserRole.Store) {
        // If the user is not a store owner, raise an error immediately.
        IO.raiseError(new IllegalArgumentException(s"權限不足：您的身份是 ${user.role}，不是商戶"))
      } else {
        IO(logger.info("身份驗證成功，使用者是商戶"))
      }

      // Step 1.2: Check if there are any fields to update
      _ <- if (newName.isEmpty && newDescription.isEmpty && newPrice.isEmpty) {
        IO.raiseError(new IllegalArgumentException("沒有提供需要更新的字段"))
      } else {
        IO(logger.info(s"檢測到需要更新的字段: name=${newName.isDefined}, description=${newDescription.isDefined}, price=${newPrice.isDefined}"))
      }

      _ <- IO(logger.info(s"步驟 2: 開始調用蛋糕管理過程以更新蛋糕資訊，ID: ${productID}"))
      
      // Call the actual update logic from CakeManagementProcess with partial update support
      result <- CakeManagementProcess.updateCake(
        productID = productID,
        newName = newName,
        newDescription = newDescription,
        newPrice = newPrice
      ).handleErrorWith { error =>
        val errorMessage = s"更新蛋糕時發生不可預期的錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }
      
      _ <- IO(logger.info(s"步驟 2.1: 蛋糕管理過程執行完畢，結果: ${result}"))


    } yield result
  }
}