package Utils

//process plan import 预留标志位，不要删除
import io.circe.*
import io.circe.syntax.*
import io.circe.generic.auto.*
import org.joda.time.DateTime
import Common.DBAPI.*
import Common.ServiceUtils.schemaName
import org.slf4j.LoggerFactory
import Common.API.{PlanContext, Planner}
import Common.Object.ParameterList
import Common.Object.SqlParameter
import cats.effect.IO
import cats.implicits.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.API.PlanContext
import io.circe.Json
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Objects.UserService.UserRole
import Objects.UserService.User
import Common.API.PlanContext
import cats.syntax.traverse.*
import cats.instances.list.*

import scala.util.Try // 提供 List 的 Traverse 實例

case object UserManagementProcess {
  private val logger = LoggerFactory.getLogger(getClass)
  //process plan code 预留标志位，不要删除
  
  
  def deleteUser(userID: String)(using PlanContext): IO[String] = {
  // val logger = LoggerFactory.getLogger("deleteUser")  // 同文后端处理: logger 统一
  
    for {
      // Step 1.1: 验证用户是否存在
      _ <- IO(logger.info(s"开始删除用户操作，用户ID: ${userID}"))
      userCheckSql <- IO(s"SELECT * FROM ${schemaName}.user_table WHERE user_id = ?")
      userResult <- readDBJsonOptional(userCheckSql, List(SqlParameter("String", userID)))
      _ <- if (userResult.isEmpty) {
        IO(logger.warn(s"未找到用户ID为 ${userID} 的记录")) *> IO.pure("用户不存在")
      } else {
        IO.unit
      }
  
      // Step 2: 删除 UserTable 中的记录
      _ <- IO(logger.info(s"开始删除 UserTable 中用户ID为 ${userID} 的记录"))
      deleteUserSql <- IO(s"DELETE FROM ${schemaName}.user_table WHERE user_id = ?")
      _ <- writeDB(deleteUserSql, List(SqlParameter("String", userID)))
  
      // Step 3.1: 检查并删除 AddressTable 中的地址记录
      _ <- IO(logger.info(s"检查 AddressTable 中是否有用户ID为 ${userID} 的地址记录"))
      addressCheckSql <- IO(s"SELECT * FROM ${schemaName}.address_table WHERE user_id = ?")
      addressResult <- readDBRows(addressCheckSql, List(SqlParameter("String", userID)))
      _ <- if (addressResult.nonEmpty) {
        IO(logger.info(s"发现 AddressTable 中用户ID为 ${userID} 的地址记录，准备删除")) *>
          writeDB(s"DELETE FROM ${schemaName}.address_table WHERE user_id = ?", List(SqlParameter("String", userID)))
      } else {
        IO(logger.info(s"未发现 AddressTable 中用户ID为 ${userID} 的地址记录，跳过删除"))
      }
  
      // Step 3.2: 检查并删除 RiderTable 中的关联记录
      _ <- IO(logger.info(s"检查 RiderTable 中是否有用户ID为 ${userID} 的关联记录"))
      riderCheckSql <- IO(s"SELECT * FROM ${schemaName}.rider_table WHERE user_id = ?")
      riderResult <- readDBRows(riderCheckSql, List(SqlParameter("String", userID)))
      _ <- if (riderResult.nonEmpty) {
        IO(logger.info(s"发现 RiderTable 中用户ID为 ${userID} 的关联记录，准备删除")) *>
          writeDB(s"DELETE FROM ${schemaName}.rider_table WHERE user_id = ?", List(SqlParameter("String", userID)))
      } else {
        IO(logger.info(s"未发现 RiderTable 中用户ID为 ${userID} 的关联记录，跳过删除"))
      }
  
      // Step 4: 返回结果提示
      resultMessage <- IO {
        val message = s"成功删除用户ID为 ${userID} 的主记录及相关附属记录"
        logger.info(message)
        message
      }
    } yield resultMessage
  }
  def ExtractUserID(userToken: String)(using PlanContext): IO[String] = {
    for{
      // Step 1: Validate userToken and get userID
      _ <- IO(logger.info(s"extract userid & json from token{userToken}"))

      json <- JsonFromToken(userToken).handleErrorWith(error => {
        val errorMessage = s"[Error] Token 为空或不存在, Token: ${userToken}, 错误信息: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      })

      _ <- IO(logger.info(s"开始验证userToken=${userToken}并解析userID"))
      userID <- validateAndExtractUserID(json)

    } yield userID
  }

  private def JsonFromToken(token: String)(using PlanContext): IO[Json] = {
    for {
      _ <- IO(logger.info(s"get json from login_token_table for token=${token}"))
      json <- readDBJson(
        s"SELECT * FROM ${schemaName}.login_token_table WHERE token = ?",
        List(SqlParameter("String", token))
      ).handleErrorWith(error => {
        val errorMessage = s"[Error] Token 为空或不存在, Token: ${token}, 错误信息: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      })
      _ <- IO(logger.info(s"success get json for token=${token}"))
    } yield json
  }

  private def validateAndExtractUserID(json: Json)(using PlanContext): IO[String] = {
    for {
      _ <- IO(logger.info(s"验证Token的有效期"))
      ExpiresAt <- IO(decodeField[DateTime](json, "expires_at"))
      NowAt <- IO(DateTime.now())
      _ <- if (ExpiresAt.isBefore(NowAt)) IO.raiseError(new IllegalArgumentException(s"过期的userToken")) else IO.unit
      _ <- IO(logger.info(s"提取userID"))
      userID <- IO(decodeField[String](json, "user_id"))
    } yield userID
  }

  def getUserInfo(userID: String)(using PlanContext): IO[User] = {
    for {
      // Step 1: Fetch user information from UserTable
      _ <- IO(logger.info(s"Fetching user information from UserTable for userID=${userID}"))
      userJson <- readDBJson(
        s"SELECT * FROM ${schemaName}.user_table WHERE user_id = ?",
        List(SqlParameter("String", userID))
      ).handleErrorWith(error => {
        val errorMessage = s"[Error] 用户未找到: ${userID}, 错误信息: ${error.getMessage}"
        IO(logger.error(errorMessage)) *> IO.raiseError(new IllegalArgumentException(errorMessage))
      })
      username <- IO { decodeField[String](userJson, "username") }
      roleStr <- IO { decodeField[String](userJson, "role") }
      role <- IO { UserRole.fromString(roleStr) } // Convert role string to UserRole
      phone_number <- IO{decodeField[String](userJson, "phone_number")}
      avatar_id <- IO{decodeField[String](userJson, "avatar_id")}
      // Construct the User object based on the gathered information
      user <- IO {
        User(
          userID = userID,
          username = username,
          role = role,
          phone_number = phone_number,
          avatar_id = avatar_id
        )
      }
    } yield user
  }


  /**
   * Obtiene toda la información de los repartidores.
   *
   * @param PlanContext Contexto, para conexión a la base de datos y logging.
   * @return IO[List[User]] Una lista que contiene la información de todos los usuarios repartidores.
   */
  def getAllRiders()(using PlanContext): IO[List[User]] = {
    for {
      // Paso 1: Registrar en el log que estamos obteniendo la información de todos los repartidores.
      _ <- IO(logger.info("Fetching all riders from the user_table"))

      // Paso 2: Consultar en la base de datos todos los usuarios con el rol "rider".
      // ¡CORREGIDO! Se añadieron las columnas phone_number y avatar_id a la consulta.
      userRows <- readDBRows(
        s"SELECT user_id, username, role, phone_number, avatar_id FROM ${schemaName}.user_table WHERE role = ?",
        List(SqlParameter("String", UserRole.Rider.toString))
      )

      // Paso 3: Mapear cada fila del resultado (Json) a un objeto User.
      riders <- IO.fromTry(Try {
        userRows.map { userJson =>
          // Usar decodeField para extraer los campos de cada Json.
          val userID = decodeField[String](userJson, "user_id")
          val username = decodeField[String](userJson, "username")
          val roleStr = decodeField[String](userJson, "role")
          val role = UserRole.fromString(roleStr) // Asegura que la cadena de rol se convierta correctamente al enum UserRole.
          val phone_number = decodeField[String](userJson, "phone_number")
          val avatar_id = decodeField[String](userJson, "avatar_id")

          // Construir el objeto User.
          User(
            userID = userID,
            username = username,
            role = role,
            phone_number = phone_number,
            avatar_id = avatar_id
          )
        }
      })
    } yield riders // Devuelve la lista final de repartidores.
  }

 
  
  def createUser(
      username: String,
      password: String,
      role: Option[UserRole],
      phoneNumber: String
  )(using PlanContext): IO[String] = {
    logger.info(s"开始创建新用户: username=${username}, role=${role.getOrElse(UserRole.Buyer)}")
    for {
      // 密码加盐
      _ <- IO(logger.info("生成盐值"))
      salt <- IO(java.util.UUID.randomUUID().toString.replace("-", ""))
      _ <- IO(logger.info(s"生成的盐值为: ${salt}"))

      _ <- IO(logger.info("调用generateSaltedPassword生成加盐密码"))
      saltedPassword <- Utils.UserAuthenticationProcess.generateSaltedPassword(password, salt)
      _ <- IO(logger.info(s"生成的加盐密码为: ${saltedPassword}"))

      finalRole <- IO(role.getOrElse(UserRole.Buyer))
      _ <- IO(logger.info(s"角色被确定为：${finalRole.toString}"))

      _ <- IO(logger.info("准备插入用户基本信息"))
      userID <- IO(java.util.UUID.randomUUID().toString)
      basicSqlInsert <-
        IO(
          s"""
INSERT INTO ${schemaName}.user_table (user_id, username, role, phone_number)
VALUES (?, ?, ?, ?)
RETURNING user_id;
       """.stripMargin)
      roleString = role.map(_.toString).getOrElse("")
      basicParams <- IO(List(
          SqlParameter("String", userID),
          SqlParameter("String", username),
          SqlParameter("String", roleString),
          SqlParameter("String", phoneNumber)
       ))

      _ <- IO(logger.info(s"准备插入新用户到数据库"))
      result <- readDBString(basicSqlInsert, basicParams).attempt
      userID <- result match {
        case Right(id) =>
          for {
            _ <- IO(logger.info(s"用户基本信息插入成功, userID=${id}"))
            _ <- IO(logger.info("准备插入用户密码信息"))
            passwordSqlInsert = s"""
INSERT INTO ${schemaName}.user_password_table (user_id, password_hash, salt)
VALUES (?, ?, ?)
RETURNING user_id
        """.stripMargin
            passwordParams = List(
              SqlParameter("String", id),
              SqlParameter("String", saltedPassword),
              SqlParameter("String", salt)
            )
            passwordResult <- readDBString(passwordSqlInsert, passwordParams).attempt
            _ <- passwordResult match {
              case Right(_) =>
                IO(logger.info("密码插入成功"))
              case Left(e) =>
                logger.error(s"密码插入失败, 错误信息: ${e.getMessage}")
                IO.raiseError(new Exception("插入密码失败"))
            }
          } yield id
        case Left(e) =>
          logger.error(s"用户创建失败, 错误信息: ${e.getMessage}")
          IO.raiseError(new Exception("创建用户失败，请检查输入的用户名是否重复或其他数据完整性问题。"))
      }
    } yield userID
  }

  def updateUser(
                  userID: String,
                  newUsername: Option[String],
                  newPhoneNumber: Option[String],
                  newAvatar: Option[String]
                )(using PlanContext): IO[String] = {
    val userTable = s"${schemaName}.user_table"

    for {
      // 1. 验证用户是否存在
      queryUserSQL <- IO(s"SELECT * FROM ${userTable} WHERE user_id = ?;")
      userIDParam <- IO(List(SqlParameter("String", userID)))
      _ <- IO(logger.info(s"查找用户: ${userID}"))
      userOpt <- readDBJsonOptional(queryUserSQL, userIDParam)

      _ <- if (userOpt.isEmpty)
      then IO.raiseError(new IllegalArgumentException(s"用户ID为${userID}的记录不存在"))
      else IO(logger.info(s"用户存在，准备更新"))

      // 2. 构建 user_table 更新字段
      updateFields <- IO {
        List(
          newUsername.map(u => "username = ? -> String" -> u),
          newPhoneNumber.map(p => "phone_number = ? -> String" -> p),
          newAvatar.map(a => "avatar_id = ? -> String" -> a),
        ).flatten
      }

      _ <- if (updateFields.isEmpty)
      then IO.raiseError(new IllegalArgumentException("没有需要更新的字段"))
      else IO.unit

      // 3. 如果有需要，更新 user_table
      _ <-
        if updateFields.nonEmpty then
          for {
            clause <- IO(updateFields.map(_._1.split("->")(0).trim).mkString(", "))
            params <- IO(updateFields.map {
              case (typedField, value) =>
                val typ = typedField.split("->")(1).trim
                SqlParameter(typ, value)
            } :+ SqlParameter("String", userID))
            sql <- IO(s"UPDATE ${userTable} SET ${clause} WHERE user_id = ?")
            _ <- IO(logger.info(s"执行 user_table 更新: ${sql}"))
            _ <- writeDB(sql, params)
          } yield ()
        else IO.unit

    } yield "更新成功"
  }


  def createWallet(userID: String, balance: Double)(using PlanContext): IO[String] = {
    val insertWalletSql =
      s"""
           INSERT INTO walletservice.wallet_table (user_id, balance)
           VALUES (?, ?)
        """.stripMargin

    val insertWalletParams = List(
      SqlParameter("String", userID),
      SqlParameter("Double", balance.toString)
    )

    for {
      // 插入钱包信息
      _ <- IO(logger.info(s"插入钱包信息 SQL: ${insertWalletSql} 参数: ${insertWalletParams.map(_.value).mkString(", ")}"))
      _ <- writeDB(insertWalletSql, insertWalletParams)

      // 返回生成的 orderID
      _ <- IO(logger.info(s"钱包信息插入完成"))
    } yield userID
  }

}
