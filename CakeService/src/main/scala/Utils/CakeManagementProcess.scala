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
import Objects.CakeService.{Cake, CartItem}
import Common.API.PlanContext

import scala.util.Try

case object CakeManagementProcess {
  private val logger = LoggerFactory.getLogger(getClass)
  //process plan code 预留标志位，不要删除

  def addCake(name: String, description: String, price: Double)(using PlanContext): IO[String] = {
    logger.info(s"增加新蛋糕: name=${name}")
    for {
      cakeID <- IO(java.util.UUID.randomUUID().toString)
      basicSqlInsert =
        s"""
INSERT INTO ${schemaName}.cake_table (cake_id, name, description, price)
VALUES (?, ?, ?, ?)""".stripMargin
      basicParams = List(
        SqlParameter("String", cakeID),
        SqlParameter("String", name),
        SqlParameter("String", description),
        SqlParameter("String", String.valueOf(price))
      )

      _ <- IO(logger.info(s"准备插入新蛋糕到数据库"))
      _ <- writeDB(basicSqlInsert, basicParams).attempt
    } yield "创建成功"
  }

  def getAllCakes(using PlanContext): IO[List[Cake]] = {
    logger.info("开始获取所有蛋糕信息")

    // SQL查询，移除 WHERE 子句以获取所有蛋糕
    val sqlQuery =
      s"""
           SELECT cake_id, name, description, price, inventory
           FROM ${schemaName}.cake_table
         """
    logger.info(s"生成的SQL查询：${sqlQuery}")

    // 此查询没有参数，传入空列表
    val parameters = List.empty

    for {
      rows <- readDBRows(sqlQuery, parameters)
      cakes <- IO {
        rows.map { row =>
          // 注意：将 product_id 改为 cake_id 以匹配 addCake 方法
          val cakeID = decodeField[String](row, "cake_id")
          val name = decodeField[String](row, "name")
          val description = decodeField[String](row, "description")
          val price = Try(decodeField[String](row, "price").toDouble).getOrElse(0.0) //查询失败返回0.0
          val inventory = (decodeField[Int](row, "inventory"))
          val cake = Cake(cakeID, name, description, price, inventory)
          logger.info(s"解码Cake记录：${cake}")
          cake
        }
      }
      _ <- IO(logger.info(s"成功获取所有蛋糕列表：共${cakes.size}条记录"))
    } yield cakes
  }

  def getAvailableCakes(using PlanContext): IO[List[Cake]] = {
    // 日志信息更新，明确说明是获取“可用”蛋糕
    logger.info("开始获取所有可用蛋糕信息 (库存 > 0)")

    // SQL查询：添加 WHERE inventory > 0 子句来过滤结果
    val sqlQuery =
      s"""
           SELECT cake_id, name, description, price, inventory
           FROM ${schemaName}.cake_table
           WHERE inventory > 0
         """
    logger.info(s"生成的SQL查询：${sqlQuery}")

    // 此查询仍然没有需要动态绑定的参数，传入空列表
    val parameters = List.empty

    for {
      rows <- readDBRows(sqlQuery, parameters)
      cakes <- IO {
        rows.map { row =>
          val cakeID = decodeField[String](row, "cake_id")
          val name = decodeField[String](row, "name")
          val description = decodeField[String](row, "description")
          val price = Try(decodeField[String](row, "price").toDouble).getOrElse(0.0)
          val inventory = decodeField[Int](row, "inventory")
          val cake = Cake(cakeID, name, description, price, inventory)
          logger.info(s"解码可用Cake记录：${cake}")
          cake
        }
      }
      // 日志信息更新，反映获取的是可用蛋糕列表
      _ <- IO(logger.info(s"成功获取所有可用蛋糕列表：共${cakes.size}条记录"))
    } yield cakes
  }

  def deleteCake(productID: String)(using PlanContext): IO[String] = {

    for {
      // Step 1.1: Check if the productID exists
      _ <- IO(logger.info(s"开始验证蛋糕是否存在，productID=${productID}"))
      cakeExists <- readDBJsonOptional(
        s"SELECT cake_id FROM ${schemaName}.cake_table WHERE cake_id = ?",
        List(SqlParameter("String", productID))
      ).map(_.isDefined)

      result <- if (!cakeExists) {
        // Step 1.2: If the productID does not exist, return error message
        IO(logger.error(s"蛋糕ID不存在，productID=${productID}")) >>
          IO.pure("蛋糕ID不存在")
      } else {
        // Step 2.1: Delete the corresponding record
        val deleteSQL = s"DELETE FROM ${schemaName}.cake_table WHERE cake_id = ?"
        IO(logger.info(s"开始删除蛋糕记录，productID=${productID}")) >>
          writeDB(deleteSQL, List(SqlParameter("String", productID))).attempt.flatMap {
            case Right(_) =>
              // Step 3.1: If deletion succeeds, return success message
              IO(logger.info(s"蛋糕删除成功，productID=${productID}")) >>
                IO.pure("删除成功")
            case Left(e) =>
              // Step 3.2: If deletion fails, return failure message
              IO(logger.error(s"蛋糕删除失败，productID=${productID}, 失败原因: ${e.getMessage}")) >>
                IO.pure("删除失败")
          }
      }
    } yield result
  }

    /**
     * 修改蛋糕信息（支持部分更新）
     *
     * @param productID      要修改的蛋糕ID
     * @param newName        新的蛋糕名称（可选）
     * @param newDescription 新的蛋糕描述（可选）
     * @param newPrice       新的价格（可选）
     * @param context        PlanContext
     * @return IO[String] a result message
     */
    def updateCake(productID: String, newName: Option[String] = None, newDescription: Option[String] = None, newPrice: Option[Double] = None)(using PlanContext): IO[String] = {
      logger.info(s"开始修改蛋糕信息: productID=${productID}")
      
      // Validate that at least one field is provided for update
      if (newName.isEmpty && newDescription.isEmpty && newPrice.isEmpty) {
        logger.error(s"没有提供任何更新字段，productID=${productID}")
        return IO.pure("至少需要提供一个更新字段")
      }
      
      for {
        // Step 1: 验证蛋糕是否存在，与删除逻辑一致
        _ <- IO(logger.info(s"验证蛋糕是否存在，productID=${productID}"))
        cakeExists <- readDBJsonOptional(
          s"SELECT cake_id FROM ${schemaName}.cake_table WHERE cake_id = ?",
          List(SqlParameter("String", productID))
        ).map(_.isDefined)

        result <- if (!cakeExists) {
          // Step 1.2: 如果蛋糕ID不存在，返回错误信息
          IO(logger.error(s"蛋糕ID不存在，无法更新: productID=${productID}")) >>
            IO.pure("蛋糕ID不存在")
        } else {
          // Step 2: 蛋糕存在，构造动态 UPDATE 语句
          val updateFields = List(
            newName.map(_ => "name = ?"),
            newDescription.map(_ => "description = ?"),
            newPrice.map(_ => "price = ?")
          ).flatten
          
          val updateSQL = s"""
            UPDATE ${schemaName}.cake_table
            SET ${updateFields.mkString(", ")}
            WHERE cake_id = ?
          """
          
          val params = List(
            newName.map(name => SqlParameter("String", name)),
            newDescription.map(desc => SqlParameter("String", desc)),
            newPrice.map(price => SqlParameter("String", String.valueOf(price)))
          ).flatten :+ SqlParameter("String", productID)

          
        IO(logger.info(s"准备更新数据库中的蛋糕记录, productID=${productID}")) >>
          writeDB(updateSQL, params).attempt.flatMap {
            case Right(_) =>
              // Step 3.1: 如果更新成功，返回成功信息
              IO(logger.info(s"蛋糕更新成功, productID=${productID}")) >>
                IO.pure("修改成功")
            case Left(e) =>
              // Step 3.2: 如果更新失败，记录错误并返回失败信息
              IO(logger.error(s"蛋糕更新失败, productID=${productID}, 失败原因: ${e.getMessage}")) >>
                IO.pure("修改失败")
          }
      }
    } yield result
  }

  /**
   * 修改库存信息
   *
   * @param productID    要修改的蛋糕ID
   * @param newInventory 新的库存数量
   * @param context      PlanContext
   * @return IO[String] a result message
   */
  def updateInventory(productID: String, newInventory: Int)(using PlanContext): IO[String] = {
    logger.info(s"开始修改库存信息: productID=${productID}, newInventory=${newInventory}")
    for {
      // Step 1: 验证产品是否存在
      // 假设库存信息和蛋糕信息关联，因此我们仍然检查 cake_table
      _ <- IO(logger.info(s"验证产品是否存在，productID=${productID}"))
      productExists <- readDBJsonOptional(
        s"SELECT cake_id FROM ${schemaName}.cake_table WHERE cake_id = ?",
        List(SqlParameter("String", productID))
      ).map(_.isDefined)

      result <- if (!productExists) {
        // Step 1.2: 如果产品ID不存在，返回错误信息
        IO(logger.error(s"产品ID不存在，无法更新库存: productID=${productID}")) >>
          IO.pure("产品ID不存在")
      } else {
        // Step 2: 产品存在，构造并执行 UPDATE 语句
        // 假设库存字段名为 'inventory' 并且在同一张表 'cake_table' 中
        val updateSQL =
          s"""
             UPDATE ${schemaName}.cake_table
             SET inventory = ?
             WHERE cake_id = ?
           """
        val params = List(
          SqlParameter("Int", String.valueOf(newInventory)), // 假设库存是整数类型
          SqlParameter("String", productID)
        )

        IO(logger.info(s"准备更新数据库中的库存记录, productID=${productID}")) >>
          writeDB(updateSQL, params).attempt.flatMap {
            case Right(_) =>
              // Step 3.1: 如果更新成功，返回成功信息
              IO(logger.info(s"库存更新成功, productID=${productID}")) >>
                IO.pure("修改成功")
            case Left(e) =>
              // Step 3.2: 如果更新失败，记录错误并返回失败信息
              IO(logger.error(s"库存更新失败, productID=${productID}, 失败原因: ${e.getMessage}")) >>
                IO.pure("修改失败")
          }
      }
    } yield result
  }

  /**
   * 将指定的商品添加到用户的购物车中（不验证用户或商品是否存在）。
   * 如果商品已在购物车中，则其数量会增加。
   * * @param productID   要添加的蛋糕的唯一ID。
   *
   * @param user_id     用户的ID。
   * @param PlanContext 用于数据库操作的隐式上下文。
   * @return 一个 IO[String]，如果操作成功，固定返回 "添加成功"。
   */

  def addToCart(productID: String, user_id: String)(using PlanContext): IO[String] = {
    // 定义 SQL 查询语句 (这部分不变)
    val inventoryCheckSQL = s"SELECT inventory FROM ${schemaName}.cake_table WHERE cake_id = ?"
    val cartCheckSQL = s"SELECT number FROM ${schemaName}.cart_table WHERE user_id = ? AND cake_id = ?"

    // 定义常量消息 (这部分不变)
    val successMessage = "添加成功"
    val stockErrorMessage = "库存不足，无法添加"
    val productNotFoundMessage = "商品不存在"
    val parsingErrorMessage = "服务器内部错误：商品数据格式不正确"

    // 步骤 1: 使用 for-comprehension 统一获取所有需要的数据
    // 这里只做数据查询，不处理逻辑。执行结果是一个 IO[(Option[Json], Option[Json])]
    val fetchData = for {
      _ <- IO(logger.info(s"开始处理用户 '$user_id' 添加商品 '$productID' 的请求。"))
      inventoryJsonOpt <- readDBJsonOptional(inventoryCheckSQL, List(SqlParameter("String", productID)))
      cartItemJsonOpt <- readDBJsonOptional(cartCheckSQL, List(SqlParameter("String", user_id), SqlParameter("String", productID)))
    } yield (inventoryJsonOpt, cartItemJsonOpt)

    // 步骤 2: 使用 flatMap 处理获取到的数据，并执行相应的业务逻辑
    fetchData.flatMap {
      // case 匹配从 fetchData 中 yield 的元组 (tuple)
      case (inventoryJsonOpt, cartItemJsonOpt) =>

        // 在这里，inventoryJsonOpt 和 cartItemJsonOpt 都已经是普通的 Option[Json] 类型
        // 我们可以对它们进行任意的同步逻辑判断
        inventoryJsonOpt match {
          case None =>
            // 情况 A: 商品不存在
            IO(logger.warn(s"用户 '$user_id' 尝试添加一个不存在的商品 '$productID'。")) *>
              IO.pure(productNotFoundMessage)

          case Some(inventoryJson) =>
            // 使用 hcursor 尝试解析库存
            inventoryJson.hcursor.downField("inventory").as[Int] match {
              case Left(decodingError) =>
                // 如果解析失败
                IO(logger.error(s"无法解析商品 '$productID' 的库存数据: ${decodingError.getMessage}", decodingError)) *>
                  IO.pure(parsingErrorMessage)

              case Right(inventory) =>
                // 解析成功，拿到库存值
                val currentCartQuantity = cartItemJsonOpt.flatMap { json =>
                  json.hcursor.downField("number").as[Int].toOption
                }.getOrElse(0)

                // 核心库存检查逻辑
                if (currentCartQuantity + 1 > inventory) {
                  // 情况 B: 库存不足
                  IO(logger.warn(s"库存不足！用户 '$user_id' 想添加商品 '$productID'。但购物车已有 $currentCartQuantity 个，而库存仅剩 $inventory 个。")) *>
                    IO.pure(stockErrorMessage)
                } else {
                  // 情况 C: 库存充足，执行数据库写操作
                  cartItemJsonOpt match {
                    case None =>
                      // C.1: 购物车中没有，执行 INSERT
                      val addID = java.util.UUID.randomUUID().toString()
                      val insertSQL = s"INSERT INTO ${schemaName}.cart_table (add_id, user_id, cake_id, number) VALUES (?, ?, ?, 1);"
                      val insertParams = List(SqlParameter("String", addID), SqlParameter("String", user_id), SqlParameter("String", productID))
                      IO(logger.info(s"正在为用户 '$user_id' 的购物车中插入新商品 '$productID'。")) *>
                        writeDB(insertSQL, insertParams) *>
                        IO.pure(successMessage)

                    case Some(_) =>
                      // C.2: 购物车中已有，执行 UPDATE
                      val updateSQL = s"UPDATE ${schemaName}.cart_table SET number = number + 1 WHERE user_id = ? AND cake_id = ?;"
                      val updateParams = List(SqlParameter("String", user_id), SqlParameter("String", productID))
                      IO(logger.info(s"用户 '$user_id' 的购物车中已存在商品 '$productID'，数量将加一。")) *>
                        writeDB(updateSQL, updateParams) *>
                        IO.pure(successMessage)
                  }
                }
            }
        }
    }
  }


  /**
   * 根據使用者ID獲取其購物車內容。
   *
   * @param userID      使用者的唯一標識符
   * @param PlanContext 執行計畫的上下文
   * @return IO 操作，最終返回一個包含該使用者購物車中所有商品的列表 (List[CartItem])
   */

  def getCartByUser(userID: String)(using PlanContext): IO[List[CartItem]] = {
    // val logger = LoggerFactory.getLogger("getCartByUser") // 同文後端處理: logger 統一
    logger.info(s"開始獲取使用者ID為 ${userID} 的購物車資訊")

    // 核心改動：在 SQL 查詢中加入 ORDER BY 子句，以確保返回順序的穩定性
    val sqlQuery =
      s"""
     SELECT T2.name, T1.number, T1.cake_id, T2.price
     FROM "${schemaName}"."cart_table" AS T1
     INNER JOIN "${schemaName}"."cake_table" AS T2
     ON T1.cake_id = T2.cake_id
     WHERE T1.user_id = ?
     ORDER BY T1.cake_id ASC -- 新增此行：按 cake_id 升序排序，確保順序固定
   """
    logger.info(s"生成的SQL查詢：${sqlQuery}")

    val parameters = List(SqlParameter("String", userID))

    // for-comprehension 的其餘部分保持不變，因為排序已在資料庫層面處理
    for {
      rows <- readDBRows(sqlQuery, parameters)
      cartItems <- IO {
        rows.map { row =>
          // 核心改動：解碼 'name' 欄位而不是 'cake_id'
          val name = decodeField[String](row, "name")
          val number = decodeField[Int](row, "number")
          val cake_id = decodeField[String](row,"cake_id")
          val price = Try(decodeField[String](row, "price").toDouble).getOrElse(0.0) //查询失败返回0.0
          val item = CartItem(name, price ,cake_id, number)
          logger.info(s"解碼 CartItem 記錄：${item}")
          item
        }
      }
      _ <- IO(logger.info(s"成功獲取使用者購物車列表：共 ${cartItems.size} 條記錄"))
    } yield cartItems
  }
  

  def deleteCartItem(userID: String, productID: String)(using PlanContext): IO[String] = {
    val logger = LoggerFactory.getLogger(getClass)

    for {
      // 步骤 1: 检查指定用户的购物车中是否存在该商品
      _ <- IO(logger.info(s"开始验证购物车商品是否存在，userID=${userID}, productID=${productID}"))
      itemExists <- readDBJsonOptional(
        s"SELECT add_id FROM ${schemaName}.cart_table WHERE user_id = ? AND cake_id = ?",
        List(
          SqlParameter("String", userID),
          SqlParameter("String", productID)
        )
      ).map(_.isDefined)

      // 步骤 2: 根据商品是否存在，决定下一步操作
      result <- if (!itemExists) {
        // 步骤 2.1: 如果商品不存在，记录警告并返回提示信息
        IO(logger.warn(s"尝试删除一个不存在的购物车商品，userID=${userID}, productID=${productID}")) >>
          IO.pure("购物车中不存在该商品")
      } else {
        // 步骤 2.2: 如果商品存在，执行删除操作
        val deleteSQL = s"DELETE FROM ${schemaName}.cart_table WHERE user_id = ? AND cake_id = ?"
        IO(logger.info(s"商品校验成功，准备从购物车删除，userID=${userID}, productID=${productID}")) >>
          writeDB(deleteSQL, List(
            SqlParameter("String", userID),
            SqlParameter("String", productID)
          )).attempt.flatMap {
            case Right(_) =>
              // 步骤 3.1: 删除成功，记录日志并返回成功信息
              IO(logger.info(s"购物车商品删除成功，userID=${userID}, productID=${productID}")) >>
                IO.pure("删除成功")
            case Left(e) =>
              // 步骤 3.2: 删除失败（例如数据库连接问题），记录错误并返回失败信息
              IO(logger.error(s"购物车商品删除失败，userID=${userID}, productID=${productID}，失败原因: ${e.getMessage}")) >>
                IO.pure("删除失败")
          }
      }
    } yield result
  }

  /**
   * 将用户购物车中指定商品的数量加一。
   *
   * 此函数会执行库存检查，确保增加后的购物车商品数量不会超过总库存。
   *
   * @param userID      用户ID
   * @param productID   商品ID (cake_id)
   * @param PlanContext 包含数据库连接、日志等信息的上下文
   * @return IO[String] 操作结果的消息，如成功、库存不足、商品不存在等。
   */
  def addOneItem(userID: String, productID: String)(using PlanContext): IO[String] = {
    // 定义 SQL 查询语句
    val inventoryCheckSQL = s"SELECT inventory FROM ${schemaName}.cake_table WHERE cake_id = ?"
    val cartCheckSQL = s"SELECT number FROM ${schemaName}.cart_table WHERE user_id = ? AND cake_id = ?"
    val updateCartSQL = s"UPDATE ${schemaName}.cart_table SET number = number + 1 WHERE user_id = ? AND cake_id = ?;"

    // 定义常量消息
    val successMessage = "数量增加成功"
    val stockErrorMessage = "库存不足，无法增加数量"
    val productNotFoundMessage = "商品不存在"
    val productNotInCartMessage = "商品不在购物车中，无法增加数量"
    val parsingErrorMessage = "服务器内部错误：数据格式不正确"

    // 步骤 1: 使用 for-comprehension 统一获取所有需要的数据
    // 这里只做数据查询，不处理逻辑。执行结果是一个 IO[(Option[Json], Option[Json])]
    val fetchData = for {
      _ <- IO(logger.info(s"开始处理用户 '$userID' 为商品 '$productID' 增加数量的请求。"))
      inventoryJsonOpt <- readDBJsonOptional(inventoryCheckSQL, List(SqlParameter("String", productID)))
      cartItemJsonOpt <- readDBJsonOptional(cartCheckSQL, List(SqlParameter("String", userID), SqlParameter("String", productID)))
    } yield (inventoryJsonOpt, cartItemJsonOpt)

    // 步骤 2: 使用 flatMap 处理获取到的数据，并执行相应的业务逻辑
    fetchData.flatMap {
      // case 匹配从 fetchData 中 yield 的元组 (tuple)
      case (inventoryJsonOpt, cartItemJsonOpt) =>

        // 使用模式匹配处理所有可能的情况
        (inventoryJsonOpt, cartItemJsonOpt) match {
          case (None, _) =>
            // 情况 A: 商品本身不存在于商品表 (cake_table)
            IO(logger.warn(s"用户 '$userID' 尝试操作一个不存在的商品 '$productID'。")) *>
              IO.pure(productNotFoundMessage)

          case (_, None) =>
            // 情况 B: 商品存在，但不在该用户的购物车 (cart_table) 中
            IO(logger.warn(s"用户 '$userID' 尝试增加购物车中不存在的商品 '$productID' 的数量。")) *>
              IO.pure(productNotInCartMessage)

          case (Some(inventoryJson), Some(cartItemJson)) =>
            // 情况 C: 商品存在且在购物车中，需要检查库存并更新
            // 使用 for-comprehension 来优雅地处理两个独立的解析过程
            val parsedData = for {
              inventory <- inventoryJson.hcursor.downField("inventory").as[Int].left.map { err =>
                IO(logger.error(s"无法解析商品 '$productID' 的库存数据: ${err.getMessage}", err)) *> IO.pure(parsingErrorMessage)
              }
              currentCartQuantity <- cartItemJson.hcursor.downField("number").as[Int].left.map { err =>
                IO(logger.error(s"无法解析用户 '$userID' 购物车中商品 '$productID' 的数量: ${err.getMessage}", err)) *> IO.pure(parsingErrorMessage)
              }
            } yield (inventory, currentCartQuantity)

            parsedData match {
              case Left(errorIO) =>
                // C.1: 任一数据解析失败
                errorIO // 直接返回包含错误日志和消息的 IO

              case Right((inventory, currentCartQuantity)) =>
                // C.2: 数据解析成功，执行核心库存检查逻辑
                if (currentCartQuantity + 1 > inventory) {
                  // 库存不足
                  IO(logger.warn(s"库存不足！用户 '$userID' 想为商品 '$productID' 增加数量。但购物车已有 $currentCartQuantity 个，库存仅有 $inventory 个。")) *>
                    IO.pure(stockErrorMessage)
                } else {
                  // 库存充足，执行数据库 UPDATE 操作
                  val updateParams = List(SqlParameter("String", userID), SqlParameter("String", productID))
                  IO(logger.info(s"库存充足。正在为用户 '$userID' 的购物车商品 '$productID' 数量加一。当前数量: $currentCartQuantity, 库存: $inventory。")) *>
                    writeDB(updateCartSQL, updateParams) *>
                    IO.pure(successMessage)
                }
            }
        }
    }
  }

  /**
   * 将用户购物车中指定商品的数量减一。
   *
   * 如果商品数量大于1，则将其数量减1。如果数量等于1，则从购物车中删除该商品。
   *
   * @param userID      用户ID
   * @param productID   商品ID (cake_id)
   * @param PlanContext 包含数据库连接、日志等信息的上下文
   * @return IO[String] 操作结果的消息，如成功、商品已移除、商品不存在等。
   */
  def minusOneItem(userID: String, productID: String)(using PlanContext): IO[String] = {
    // 定义 SQL 查询和操作语句
    // 注意：我们不需要检查库存，只需要检查购物车中的数量
    val cartCheckSQL = s"SELECT number FROM ${schemaName}.cart_table WHERE user_id = ? AND cake_id = ?"
    val productCheckSQL = s"SELECT cake_id FROM ${schemaName}.cake_table WHERE cake_id = ?" // 确认商品本身存在
    val updateCartSQL = s"UPDATE ${schemaName}.cart_table SET number = number - 1 WHERE user_id = ? AND cake_id = ?;"
    val deleteFromCartSQL = s"DELETE FROM ${schemaName}.cart_table WHERE user_id = ? AND cake_id = ?;"

    // 定义常量消息
    val successMessage = "数量减少成功"
    val itemRemovedMessage = "商品已从购物车中移除"
    val productNotFoundMessage = "商品不存在"
    val productNotInCartMessage = "商品不在购物车中，无法减少数量"
    val parsingErrorMessage = "服务器内部错误：数据格式不正确"

    // 步骤 1: 使用 for-comprehension 统一获取所有需要的数据
    // 为了保持与 addOneItem 结构一致，我们同时检查商品是否存在和购物车中是否有该商品
    val fetchData = for {
      _ <- IO(logger.info(s"开始处理用户 '$userID' 为商品 '$productID' 减少数量的请求。"))
      productExistsJsonOpt <- readDBJsonOptional(productCheckSQL, List(SqlParameter("String", productID)))
      cartItemJsonOpt <- readDBJsonOptional(cartCheckSQL, List(SqlParameter("String", userID), SqlParameter("String", productID)))
    } yield (productExistsJsonOpt, cartItemJsonOpt)

    // 步骤 2: 使用 flatMap 处理获取到的数据，并执行相应的业务逻辑
    fetchData.flatMap {
      case (productExistsJsonOpt, cartItemJsonOpt) =>

        (productExistsJsonOpt, cartItemJsonOpt) match {
          case (None, _) =>
            // 情况 A: 商品本身不存在于商品表 (cake_table)
            IO(logger.warn(s"用户 '$userID' 尝试操作一个不存在的商品 '$productID'。")) *>
              IO.pure(productNotFoundMessage)

          case (_, None) =>
            // 情况 B: 商品存在，但不在该用户的购物车 (cart_table) 中
            IO(logger.warn(s"用户 '$userID' 尝试减少购物车中不存在的商品 '$productID' 的数量。")) *>
              IO.pure(productNotInCartMessage)

          case (Some(_), Some(cartItemJson)) =>
            // 情况 C: 商品存在且在购物车中，需要检查数量并更新或删除
            // 解析购物车中的商品数量
            val parsedQuantity = cartItemJson.hcursor.downField("number").as[Int].left.map { err =>
              IO(logger.error(s"无法解析用户 '$userID' 购物车中商品 '$productID' 的数量: ${err.getMessage}", err)) *> IO.pure(parsingErrorMessage)
            }

            parsedQuantity match {
              case Left(errorIO) =>
                // C.1: 数据解析失败
                errorIO // 直接返回包含错误日志和消息的 IO

              case Right(currentCartQuantity) =>
                // C.2: 数据解析成功，执行核心逻辑
                if (currentCartQuantity > 1) {
                  // 数量大于1，执行 UPDATE 操作
                  val updateParams = List(SqlParameter("String", userID), SqlParameter("String", productID))
                  IO(logger.info(s"正在为用户 '$userID' 的购物车商品 '$productID' 数量减一。当前数量: $currentCartQuantity。")) *>
                    writeDB(updateCartSQL, updateParams) *>
                    IO.pure(successMessage)
                } else {
                  // 数量为1 (或更少，作为兜底)，执行 DELETE 操作
                  val deleteParams = List(SqlParameter("String", userID), SqlParameter("String", productID))
                  IO(logger.info(s"用户 '$userID' 的购物车商品 '$productID' 数量为1，执行删除操作。")) *>
                    writeDB(deleteFromCartSQL, deleteParams) *>
                    IO.pure(itemRemovedMessage)
                }
            }
        }
    }
  }
  
}

