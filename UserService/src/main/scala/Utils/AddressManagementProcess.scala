package Utils

//process plan import 预留标志位，不要删除
import io.circe._
import io.circe.syntax._
import io.circe.generic.auto._
import org.joda.time.DateTime
import Common.DBAPI._
import Common.ServiceUtils.schemaName
import org.slf4j.LoggerFactory
import Objects.UserService.AddressRegion
import Common.API.{PlanContext, Planner}
import Common.Object.SqlParameter
import cats.effect.IO
import cats.implicits.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}
import Common.API.PlanContext
import Objects.UserService.Address
import Common.API.{PlanContext}
import Common.DBAPI.{readDBRows, decodeField}
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import Common.DBAPI.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import cats.implicits._
import cats.syntax.all._
case object AddressManagementProcess {
  private val logger = LoggerFactory.getLogger(getClass)
  //process plan code 预留标志位，不要删除
  
  def addAddress(userID: String, detail: String, region: AddressRegion)(using PlanContext): IO[String] = {
  // val logger = LoggerFactory.getLogger(getClass)  // 同文后端处理: logger 统一
  
    for {
      // Step 1: Check if userID exists in user_table
      _ <- IO(logger.info(s"Validating if userID '${userID}' exists in user_table"))
      existingUserOpt <- readDBJsonOptional(
        s"SELECT user_id FROM ${schemaName}.user_table WHERE user_id = ?",
        List(SqlParameter("String", userID))
      )
      response <- existingUserOpt match {
        case None =>
          // Step 1.1: If userID does not exist, log and return a failure message
          val errorMessage = s"User with userID '${userID}' does not exist."
          IO(logger.info(errorMessage)) *> IO(errorMessage)
  
        case Some(_) =>
          // Step 2: Insert the new address into address_table
          val insertSQL =
            s"""
  INSERT INTO ${schemaName}.address_table (address_id, user_id, detail, region)
  VALUES (?, ?, ?, ?);
  """.stripMargin
          val addressID = java.util.UUID.randomUUID.toString // Generate a unique address_id
          val params = List(
            SqlParameter("String", addressID),
            SqlParameter("String", userID),
            SqlParameter("String", detail),
            SqlParameter("String", region.toString) // Use toString for Enum to store string representation
          )
  
          for {
            _ <- IO(logger.info(s"Inserting new address for userID '${userID}' with details"))
            _ <- writeDB(insertSQL, params)
            successMessage = s"Address successfully added for userID '${userID}'"
            _ <- IO(logger.info(successMessage))
          } yield successMessage
      }
    } yield response
  }
  
  
  def deleteAddress(addressID: String)(using PlanContext): IO[String] = {
  // val logger = LoggerFactory.getLogger(getClass)  // 同文后端处理: logger 统一
  
    for {
      // Step 1.1: Check if the addressID exists
      _ <- IO(logger.info(s"开始验证地址是否存在，addressID=${addressID}"))
      addressExists <- readDBJsonOptional(
        s"SELECT address_id FROM ${schemaName}.address_table WHERE address_id = ?",
        List(SqlParameter("String", addressID))
      ).map(_.isDefined)
  
      result <- if (!addressExists) {
        // Step 1.2: If the addressID does not exist, return error message
        IO(logger.error(s"地址ID不存在，addressID=${addressID}")) >>
          IO.pure("地址ID不存在")
      } else {
        // Step 2.1: Delete the corresponding record
        val deleteSQL = s"DELETE FROM ${schemaName}.address_table WHERE address_id = ?"
        IO(logger.info(s"开始删除地址记录，addressID=${addressID}")) >>
          writeDB(deleteSQL, List(SqlParameter("String", addressID))).attempt.flatMap {
            case Right(_) =>
              // Step 3.1: If deletion succeeds, return success message
              IO(logger.info(s"地址删除成功，addressID=${addressID}")) >>
                IO.pure("删除成功")
            case Left(e) =>
              // Step 3.2: If deletion fails, return failure message
              IO(logger.error(s"地址删除失败，addressID=${addressID}, 失败原因: ${e.getMessage}")) >>
                IO.pure("删除失败")
          }
      }
    } yield result
  }
  
  def getAddressesByUser(userID: String)(using PlanContext): IO[List[Address]] = {
  // val logger = LoggerFactory.getLogger("getAddressesByUser")  // 同文后端处理: logger 统一
    logger.info(s"开始获取用户ID为${userID}的地址信息")
  
    val sqlQuery =
      s"""
         SELECT address_id, detail, region
         FROM ${schemaName}.address_table
         WHERE user_id = ?
       """
    logger.info(s"生成的SQL查询：${sqlQuery}")
  
    val parameters = List(SqlParameter("String", userID))
  
    for {
      rows <- readDBRows(sqlQuery, parameters)
      addresses <- IO {
        rows.map { row =>
          val addressID = decodeField[String](row, "address_id")
          val detail = decodeField[String](row, "detail")
          val regionString = decodeField[String](row, "region")
          val region = AddressRegion.fromString(regionString)
          val address = Address(addressID, detail, region)
          logger.info(s"解码Address记录：${address}")
          address
        }
      }
      _ <- IO(logger.info(s"成功获取用户地址列表：共${addresses.size}条记录"))
    } yield addresses
  }
  
  def updateAddress(addressID: String, newDetail: Option[String], newRegion: Option[AddressRegion])(using PlanContext): IO[String] = {
    logger.info(s"[updateAddress] 开始更新地址信息，addressID=${addressID}, newDetail=${newDetail}, newRegion=${newRegion}")
  
    val selectSql =
      s"""
         SELECT * FROM ${schemaName}.address_table WHERE address_id = ?
      """.stripMargin
    val selectParams = List(SqlParameter("String", addressID))
  
    for {
      // Step 1: 确定需要更新的地址记录。
      existingAddressOpt <- readDBJsonOptional(selectSql, selectParams)
      _ <- existingAddressOpt match {
        case Some(_) => IO(logger.info(s"[updateAddress] 查找到地址记录 addressID=${addressID}"))
        case None    => IO.raiseError(new RuntimeException(s"地址ID不存在: addressID=${addressID}"))
      }
  
      // Step 2: 生成需要执行的更新语句。
      // 2.1: 将可选字段构建为更新语句
      updateFields <- IO {
        newDetail.map(_ => "detail = ?").toList ++
        newRegion.map(_ => "region = ?").toList
      }
      _ <- IO.raiseError(new IllegalArgumentException("没有要更新的字段"))
        .whenA(updateFields.isEmpty)
      updateSql <- IO{s"UPDATE ${schemaName}.address_table SET ${updateFields.mkString(", ")} WHERE address_id = ?"}
      updateParams <- IO {
        newDetail.map(detail => SqlParameter("String", detail)).toList ++
        newRegion.map(region => SqlParameter("String", region.toString)).toList ++
        List(SqlParameter("String", addressID))
      }
      _ <- IO(logger.info(s"[updateAddress] 生成更新SQL: ${updateSql} 参数: ${updateParams.map(_.value).mkString(", ")}"))
  
      // Step 3: 执行更新操作。
      updateResult <- writeDB(updateSql, updateParams)
      _ <- IO(logger.info(s"[updateAddress] 数据库更新结果: ${updateResult}"))
  
    } yield {
      // Step 4: 返回操作结果
      "success"
    }
  }
}
