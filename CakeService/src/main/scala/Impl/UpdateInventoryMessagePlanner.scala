package Impl

import APIs.UserService.GetUserInfoMessage
import Common.API.{PlanContext, Planner}
import Common.DBAPI.*
import Common.Object.SqlParameter
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.ServiceUtils.schemaName
import Objects.CakeService.*
import Objects.UserService.UserRole
import Utils.CakeManagementProcess
import Utils.CakeManagementProcess.updateCake
import cats.effect.IO
import cats.implicits.*
import io.circe.*
import io.circe.generic.auto.*
import io.circe.syntax.*
import org.joda.time.DateTime
import org.slf4j.LoggerFactory

case class UpdateInventoryMessagePlanner(
                                         userToken: String,
                                         productID: String,
                                         newInventory: Int,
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

      _ <- IO(logger.info(s"步驟 2: 開始調用蛋糕管理過程以更新蛋糕資訊，ID: ${productID}"))
      // Call the actual update logic from CakeManagementProcess
      result <- CakeManagementProcess.updateInventory(productID, newInventory).handleErrorWith { error =>
        val errorMessage = s"更新蛋糕時發生不可預期的錯誤: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalStateException(errorMessage))
      }
      _ <- IO(logger.info(s"步驟 2.1: 蛋糕管理過程執行完畢，結果: ${result}"))


    } yield result
  }
}