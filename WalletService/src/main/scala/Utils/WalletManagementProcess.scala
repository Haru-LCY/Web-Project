package Utils

//process plan import 预留标志位，不要删除
import io.circe.*
import io.circe.syntax.*
import io.circe.parser.decode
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
import Objects.WalletService.{Transaction, TransactionType}
import Objects.WalletService.TransactionType.{AdminAdjustment, DeliveryFeePayout, Payment, Penalty, Refund, TopUp, Withdraw}

import java.util.UUID

case object WalletManagementProcess {
  private val logger = LoggerFactory.getLogger(getClass)
  //process plan code 预留标志位，不要删除


  def createWallet(userID: String, balance: Double)(using PlanContext): IO[String] = {
    val insertWalletSql =
      s"""
          INSERT INTO ${schemaName}.wallet_table (user_id, balance)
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

  def createTransaction(userID: String, orderID: Option[String], amount: Double, transactionType: TransactionType)(using planContext: PlanContext): IO[String] = {
    val transactionID = UUID.randomUUID().toString
    val currentTime = DateTime.now()

    // --- SQL 模板 (无变化) ---
    val getRootUserSql = "SELECT user_id FROM userservice.user_table WHERE username = ?"
    val insertTransactionSql = s"INSERT INTO ${schemaName}.transaction_table (transaction_id, user_id, order_id, amount, transaction_type, timestamp) VALUES (?, ?, ?, ?, ?, ?)"
    val updateWalletBalanceSql = s"UPDATE ${schemaName}.wallet_table SET balance = balance + ? WHERE user_id = ?"

    // --- 辅助函数 (已修正返回类型) ---
    // getRootUserID 依然返回 IO[String]，因为我们需要 user_id
    def getRootUserID: IO[String] =
      IO(logger.info("Looking up root user ID...")) *>
        readDBString(getRootUserSql, List(SqlParameter("String", "root"))).handleErrorWith {
          case e: Throwable => IO.raiseError(new Exception("Root user with username 'root' not found or query failed.", e))
        }

    // **已修正**: 此函数返回 IO[String] 因为它调用了 writeDB
    def insertTransactionRecord(primaryUserID: String, finalAmount: Double): IO[String] = {
      val params = List(
        SqlParameter("String", transactionID),
        SqlParameter("String", primaryUserID),
        SqlParameter("String", orderID.getOrElse("")),
        SqlParameter("Double", finalAmount.toString),
        SqlParameter("String", transactionType.toString),
        SqlParameter("DateTime", encodeDateTime(currentTime).noSpaces)
      )
      IO(logger.info(s"Inserting transaction record ${transactionID} for user ${primaryUserID}")) *>
        writeDB(insertTransactionSql, params)
    }

    // **已修正**: 此函数返回 IO[String] 因为它调用了 writeDB
    def updateWallet(targetUserID: String, amountChange: Double): IO[String] = {
      val params = List(
        SqlParameter("Double", amountChange.toString),
        SqlParameter("String", targetUserID)
      )
      IO(logger.info(s"Updating wallet for user ${targetUserID} by amount ${amountChange}")) *>
        writeDB(updateWalletBalanceSql, params)
    }


    // --- 主逻辑：根据交易类型进行模式匹配 ---

    transactionType match {
      case Payment =>
        for {
          // getRootUserID 返回 IO[String], 我们需要它的值, 所以用 rootUserID <-
          rootUserID <- getRootUserID
          _ <- IO(logger.info(s"Processing PAYMENT. User: ${userID} -> Root: ${rootUserID}. Amount: ${amount}"))
          // 下面这些函数现在都返回 IO[String], 但我们不需要它们的返回值
          // 所以必须使用 `_ <-` 来执行它们并忽略结果
          _ <- insertTransactionRecord(userID, amount)
          _ <- updateWallet(userID, amount)
          _ <- updateWallet(rootUserID, -amount)
          _ <- IO(logger.info(s"Transaction ${transactionID} created successfully."))
        } yield transactionID

      case Refund =>
        for {
          rootUserID <- getRootUserID
          _ <- IO(logger.info(s"Processing REFUND. Root: ${rootUserID} -> User: ${userID}"))
          // 同样，必须使用 `_ <-` 来处理返回 IO[String] 的函数
          _ <- insertTransactionRecord(userID, amount.abs)
          _ <- updateWallet(rootUserID, -amount.abs)
          _ <- updateWallet(userID, amount.abs)
          _ <- IO(logger.info(s"Transaction ${transactionID} created successfully."))
        } yield transactionID

      case DeliveryFeePayout =>
        for {
          rootUserID <- getRootUserID
          _ <- IO(logger.info(s"Processing DELIVERY FEE PAYOUT. Root: ${rootUserID} -> Rider: ${userID}"))
          // 同样，必须使用 `_ <-`
          _ <- insertTransactionRecord(userID, amount.abs)
          _ <- updateWallet(rootUserID, -amount.abs)
          _ <- updateWallet(userID, amount.abs)
          _ <- IO(logger.info(s"Transaction ${transactionID} created successfully."))
        } yield transactionID

      case TopUp | AdminAdjustment | Penalty | Withdraw =>
        val amountChange = transactionType match {
          case TopUp => amount.abs
          case Withdraw => -amount.abs
          case Penalty => -amount.abs
          case AdminAdjustment => amount
        }
        for {
          _ <- IO(logger.info(s"Processing SINGLE-PARTY transaction: ${transactionType} for user ${userID}"))
          // 同样，必须使用 `_ <-`
          _ <- insertTransactionRecord(userID, amountChange)
          _ <- updateWallet(userID, amountChange)
          _ <- IO(logger.info(s"Transaction ${transactionID} created successfully."))
        } yield transactionID
    }
  }
  
  /**
   * 根据用户ID查询所有交易记录
   *
   * @param userID 用户的唯一ID
   * @return IO[List[Transaction]] 返回该用户所有交易记录的列表
   */
  def getTransactionsByUserID(userID: String)(using PlanContext): IO[List[Transaction]] = {
    val selectTransactionsSql =
      s"""
            SELECT * FROM ${schemaName}.transaction_table WHERE user_id = ? ORDER BY timestamp DESC
         """.stripMargin

    val selectTransactionsParams = List(SqlParameter("String", userID))

    for {
      _ <- IO(logger.info(s"Querying transactions for userID: $userID"))
      resultJsonList <- readDBRows(selectTransactionsSql, selectTransactionsParams)
      // 使用 traverse 和 circe 的自动解码功能将 Json 列表转换为 Transaction 列表
      // 如果任何一个解码失败，整个IO将失败
      transactions <- resultJsonList.traverse(json => IO.fromEither(json.as[Transaction]))
      _ <- IO(logger.info(s"Found ${transactions.length} transactions for userID: $userID"))
    } yield transactions
  }
  
    
}

