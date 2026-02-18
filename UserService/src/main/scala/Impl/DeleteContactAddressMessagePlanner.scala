package Impl


import Common.API.{PlanContext, Planner}
import Utils.AddressManagementProcess.{deleteAddress, getAddressesByUser}
import org.slf4j.LoggerFactory
import cats.effect.IO
import io.circe._
import io.circe.generic.auto._
import Utils.UserManagementProcess.ExtractUserID


case class DeleteContactAddressMessagePlanner(
  userToken: String,
  addressID: String,
  override val planContext: PlanContext
) extends Planner[String] {

  val logger = LoggerFactory.getLogger(this.getClass.getSimpleName + "_" + planContext.traceID.id)

  override def plan(using PlanContext): IO[String] = {
    for {
      // Step 1: Validate user identity and parse userID from userToken
      _ <- IO(logger.info(s"开始验证用户身份，userToken=${userToken}"))
      userID <- ExtractUserID(userToken)
      
      // Step 2: Validate address ownership
      _ <- IO(logger.info(s"开始验证地址关系，addressID=${addressID}，userID=${userID}"))
      addressOwned <- validateAddressOwnership(userID, addressID)

      // Step 3: Delete address record if validation successful
      result <- if (addressOwned) deleteAddressRecord(addressID) else {
        IO(logger.info("地址不属于用户，无权删除")) >> IO.pure("无权删除此地址")
      }
    } yield result
  }



  private def validateAddressOwnership(userID: String, addressID: String)(using PlanContext): IO[Boolean] = {
    for {
      _ <- IO(logger.info(s"调用getAddressesByUser(userID=${userID})获取用户的地址列表"))
      addresses <- getAddressesByUser(userID)
      _ <- IO(logger.info(s"用户${userID}的地址列表：${addresses.map(_.addressID)}"))
      isOwned = addresses.exists(_.addressID == addressID)
      _ <- IO(logger.info(s"地址${addressID}属于用户${userID}的验证结果：${isOwned}"))
    } yield isOwned
  }

  private def deleteAddressRecord(addressID: String)(using PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info(s"调用deleteAddress(addressID=${addressID})删除地址记录"))
      deleteResult <- deleteAddress(addressID)
      resultMessage = if (deleteResult == "删除成功") {
        logger.info(s"地址删除成功，addressID=${addressID}") 
        "删除成功"
      } else {
        logger.error(s"地址删除失败，addressID=${addressID}") 
        "删除失败"
      }
    } yield resultMessage
  }
}