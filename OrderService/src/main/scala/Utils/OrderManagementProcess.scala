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
import Common.API.PlanContext
import io.circe.Json
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Objects.OrderService.{Order, OrderItem, OrderStatus}
import io.circe.KeyEncoder.encodeKeyInt
import Common.API.PlanContext
import Objects.OrderService.{AfterSalesResponse, AfterSalesStatus}
import Objects.UserService.Address
import Objects.UserService.Address.given
import Objects.UserService.UserRole
import Objects.UserService.UserRole.*

case object OrderManagementProcess {
  private val logger = LoggerFactory.getLogger(getClass)
  //process plan code 预留标志位，不要删除


  def createOrder(
                   buyerID: String,
                   items: List[OrderItem],
                   address: Address,
                   deliveryFee: Double,
                   totalPrice: Double,
                   riderID: Option[String],
                   status: OrderStatus
                 )(using PlanContext): IO[String] = {
    // Step 1: 生成新的 orderID
    val orderID = java.util.UUID.randomUUID().toString
    logger.info(s"生成的 orderID 为: ${orderID}")

    // Step 2: 将订单信息插入 OrderTable
    val insertOrderSql =
      s"""
         INSERT INTO ${schemaName}.order_table (order_id, buyer_id, items, address, delivery_fee, total_price, rider_id, status)
         VALUES (?, ?, ?::jsonb, ?::jsonb, ?, ?, ?, ?)
       """.stripMargin

    val insertOrderParams = List(
      SqlParameter("String", orderID),
      SqlParameter("String", buyerID),
      SqlParameter("String", items.asJson.noSpaces),
      SqlParameter("String", address.asJson.noSpaces),
      SqlParameter("Double", deliveryFee.toString),
      SqlParameter("Double", totalPrice.toString),
      SqlParameter("String", riderID.getOrElse("")),
      SqlParameter("String", status.toString)
    )

    val cakeTable = s"cakeservice.cake_table"

    // Step 3: 执行数据库操作
    for {
      // --- 新增逻辑：下单时扣减库存 ---
      _ <- IO(logger.info(s"订单 ${orderID} 创建成功，开始检查并更新库存。"))
      _ <- items.traverse_ { orderitem =>
        val productID = orderitem.productID
        val number = orderitem.number
        val selectSQL = s"SELECT inventory FROM ${cakeTable} WHERE cake_id = ?"
        val selectParams = List(SqlParameter("String", productID))

        readDBJsonOptional(selectSQL, selectParams).flatMap {
          case Some(inventoryJson) =>
            val inventoryEither = inventoryJson.hcursor.downField("inventory").as[Int]
            IO.fromEither(inventoryEither.left.map(e => new Exception(s"解析蛋糕 ${productID} 的庫存失敗: ${e.getMessage}")))
              .flatMap { currentInventory =>
                if (currentInventory < number) {
                  IO.raiseError(new IllegalStateException(s"库存不足: 蛋糕ID ${productID} 仅剩 ${currentInventory} 件, 需要 ${number} 件。"))
                } else {
                  val updateInventorySQL = s"UPDATE ${cakeTable} SET inventory = inventory - ? WHERE cake_id = ?"
                  val updateParams = List(SqlParameter("Int", number.toString), SqlParameter("String", productID))
                  IO(logger.info(s"蛋糕ID ${productID} 库存充足 (${currentInventory}件)，正在更新...")) *>
                    writeDB(updateInventorySQL, updateParams).void
                }
              }
          case None =>
            IO.raiseError(new Exception(s"找不到蛋糕ID ${productID} 的庫存記錄。"))
        }
      }
      // --- 新增逻辑结束 ---

      // 插入订单信息
      _ <- IO(logger.info(s"插入订单信息 SQL: ${insertOrderSql} 参数: ${insertOrderParams.map(_.value).mkString(", ")}"))
      _ <- writeDB(insertOrderSql, insertOrderParams)

      // 返回生成的 orderID
      _ <- IO(logger.info(s"订单信息插入完成，最终返回的 orderID: ${orderID}"))
    } yield orderID
  }

  def updateOrderInfo(
                       orderID: String,
                       newAddress: Option[Address],
                       newDeliveryFee: Option[Double],
                       newTotalPrice: Option[Double],
                       newRiderID: Option[String],
                       newStatus: Option[OrderStatus]
                     )(using PlanContext): IO[String] = {
    val orderTable = s"${schemaName}.order_table"
    val cakeTable = s"cakeservice.cake_table"

    for {
      queryOrderSQL <- IO(s"SELECT * FROM ${orderTable} WHERE order_id = ?;")
      param <- IO(List(SqlParameter("String", orderID)))
      _ <- IO(logger.info(s"查找订单: ${orderID}"))
      orderOpt <- readDBJsonOptional(queryOrderSQL, param)
      orderJson <- IO.fromOption(orderOpt)(new IllegalArgumentException(s"订单ID为${orderID}的记录不存在"))

      // 主要逻辑分支，处理不同状态变更
      _ <- {
        val originalStatusResult = orderJson.hcursor.downField("status").as[OrderStatus]

        (originalStatusResult, newStatus) match {

          // --- 新增逻辑：处理取消订单，返还库存 ---
          // 状态从 '等待配送' 变为 '已完成'，被视为取消操作，需要将库存加回去
          case (Right(OrderStatus.PendingDelivery), Some(OrderStatus.Completed)) =>
            for {
              _ <- IO(logger.info(s"订单 ${orderID} 被取消 (状态从 '等待配送' 变为 '已完成')，正在返还库存。"))
              // 同样需要解析订单中的商品列表
              itemsJsonString <- IO.fromEither(orderJson.hcursor.downField("items").as[String])
                .handleErrorWith(e => IO.raiseError(new Exception(s"读取订单项目字符串失败: ${e.getMessage}")))
              items <- IO.fromEither(io.circe.parser.decode[List[OrderItem]](itemsJsonString))
                .handleErrorWith(e => IO.raiseError(new Exception(s"解析订单项目JSON失败: ${e.getMessage}")))


              // 遍历所有商品，并将其数量加回库存
              // 注意：这里是直接增加，不进行前置检查，因为返还库存不会导致负数等问题
              _ <- items.traverse_ { item =>
                // SQL语句中的关键改变是 "inventory + ?"
                val updateInventorySQL = s"UPDATE ${cakeTable} SET inventory = inventory + ? WHERE cake_id = ?"
                val updateParams = List(SqlParameter("Int", item.number.toString), SqlParameter("String", item.productID))
                IO(logger.info(s"正在为蛋糕ID ${item.productID} 返还库存 ${item.number} 件。")) *>
                  writeDB(updateInventorySQL, updateParams).void // 执行数据库更新，并忽略成功结果
              }
            } yield ()
          // --- 新增逻辑结束 ---

          case (Left(decodingFailure), _) =>
            IO.raiseError(new Exception(s"无法解析原始订单状态: ${decodingFailure.getMessage}"))

          // 其他状态变更，目前不执行特殊操作
          case _ =>
            IO.unit
        }
      }

      _ <- IO(logger.info(s"库存操作完毕，准备更新订单表..."))

      // 更新订单表本身的逻辑保持不变
      updateFields <- IO {
        List(
          newAddress.map(a => "address = ?::jsonb -> String" -> a.asJson.noSpaces),
          newDeliveryFee.map(dp => "delivery_fee = ? -> Double" -> dp.toString),
          newRiderID.map(r => "rider_id = ? -> String" -> r),
          newStatus.map(s => "status = ? -> String" -> s.toString)
        ).flatten
      }

      _ <- if (updateFields.isEmpty)
      then IO.raiseError(new IllegalArgumentException("没有需要更新的字段"))
      else IO.unit

      _ <- if (updateFields.nonEmpty) then
        for {
          clause <- IO(updateFields.map(_._1.split("->")(0).trim).mkString(", "))
          params <- IO(updateFields.map {
            case (typedField, value) =>
              val typ = typedField.split("->")(1).trim
              SqlParameter(typ, value)
          } :+ SqlParameter("String", orderID))
          sql <- IO(s"UPDATE ${orderTable} SET ${clause} WHERE order_id = ?")
          _ <- IO(logger.info(s"执行 order_table 更新: ${sql}"))
          _ <- writeDB(sql, params)
        } yield ()
      else IO.unit

    } yield "更新成功"
  }


    def getOrderInfo(orderID: String)(using PlanContext): IO[Order] = {
      for {
        _ <- IO(logger.info(s"Fetching order information from OrderTable for orderID=${orderID}"))
        orderJson <- readDBJson(
          s"SELECT * FROM ${schemaName}.order_table WHERE order_id = ?",
          List(SqlParameter("String", orderID))
        )
        buyerID <- IO {
          decodeField[String](orderJson, "buyer_id")
        }

        // ▼▼▼ 對 items 進行二次解碼 ▼▼▼
        items <- IO {
          val itemsJsonString = decodeField[String](orderJson, "items")
          decode[List[OrderItem]](itemsJsonString) match {
            case Right(itemList) => itemList
            case Left(error) => throw new RuntimeException(s"Failed to parse items JSON string: $error")
          }
        }

        // ▼▼▼ 對 address 進行二次解碼 ▼▼▼
        address <- IO {
          val addressJsonString = decodeField[String](orderJson, "address")
          decode[Address](addressJsonString) match {
            case Right(addr) => addr
            case Left(error) => throw new RuntimeException(s"Failed to parse address JSON string: $error")
          }
        }

        deliveryFee <- IO {
          decodeField[Double](orderJson, "delivery_fee")
        }
        totalPrice <- IO {
          decodeField[Double](orderJson, "total_price")
        }
        riderID <- IO {
          decodeField[Option[String]](orderJson, "rider_id")
        }
        status <- IO {
          decodeField[OrderStatus](orderJson, "status")
        }

        _ <- IO(logger.info(s"Fetched all order information for orderID=${orderID}"))
        order <- IO {
          Order(
            orderID = orderID,
            buyerID = buyerID,
            items = items,
            address = address,
            deliveryFee = deliveryFee,
            totalPrice = totalPrice,
            riderID = riderID,
            status = status
          )
        }
      } yield order
    }

    /**
     * Get a filtered list of orders based on user role and filter criteria
     *
     * @param userID    User ID for role-based access control
     * @param userRole  User role (Buyer, Rider, Store)
     * @param statuses  Optional list of order statuses to filter by
     * @param fromDate  Optional start date for filtering orders
     * @param toDate    Optional end date for filtering orders
     * @param sortBy    Field to sort by (orderID, totalPrice, status, etc.)
     * @param sortOrder Sort order (ASC or DESC)
     */
    def getOrdersList(
                       userID: String,
                       userRole: UserRole,
                       statuses: Option[List[OrderStatus]] = None,
                       fromDate: Option[DateTime] = None,
                       toDate: Option[DateTime] = None,
                       sortBy: String = "order_id",
                       sortOrder: String = "DESC"
                     )(using PlanContext): IO[List[Order]] = {

      for {
        _ <- IO(logger.info(s"Getting orders list for userID=${userID}, role=${userRole}"))

        // ... (The query building part remains the same) ...
        (whereClause, params) <- IO {
          var conditions = List.empty[String]
          var parameters = List.empty[SqlParameter]

          userRole match {
            case Buyer =>
              conditions = conditions :+ "buyer_id = ?"
              parameters = parameters :+ SqlParameter("String", userID)
            case Rider =>
              conditions = conditions :+ "(rider_id IS NULL OR rider_id = '' OR rider_id = ?)"
              parameters = parameters :+ SqlParameter("String", userID)
            case Store =>
              ()
          }

          statuses.foreach { statusList =>
            if (statusList.nonEmpty) {
              val statusPlaceholders = statusList.map(_ => "?").mkString(", ")
              conditions = conditions :+ s"status IN (${statusPlaceholders})"
              parameters = parameters ++ statusList.map(s => SqlParameter("String", s.toString))
            }
          }

          fromDate.foreach { date =>
            conditions = conditions :+ "created_at >= ?"
            parameters = parameters :+ SqlParameter("Timestamp", date.toString("yyyy-MM-dd HH:mm:ss"))
          }

          toDate.foreach { date =>
            conditions = conditions :+ "created_at <= ?"
            parameters = parameters :+ SqlParameter("Timestamp", date.toString("yyyy-MM-dd HH:mm:ss"))
          }

          val whereClause = if (conditions.nonEmpty) s"WHERE ${conditions.mkString(" AND ")}" else ""
          (whereClause, parameters)
        }

        validSortBy <- IO {
          val validSortFields = Set("order_id", "buyer_id", "total_price", "delivery_fee", "status", "created_at")
          if (validSortFields.contains(sortBy.toLowerCase)) sortBy.toLowerCase else "order_id"
        }

        validSortOrder <- IO {
          if (sortOrder.toUpperCase == "ASC" || sortOrder.toUpperCase == "DESC") sortOrder.toUpperCase else "DESC"
        }

        sql <- IO {
          s"""
           SELECT order_id, buyer_id, items, address, delivery_fee, total_price, rider_id, status
           FROM ${schemaName}.order_table
           ${whereClause}
           ORDER BY ${validSortBy} ${validSortOrder}
        """.stripMargin
        }

        _ <- IO(logger.info(s"Executing orders list query: ${sql}"))
        _ <- IO(logger.info(s"Query parameters: ${params.map(_.value).mkString(", ")}"))

        orderJsons <- readDBRows(sql, params)

        orders <- orderJsons.traverse { orderJson =>
          for {
            orderID <- IO {
              decodeField[String](orderJson, "order_id")
            }
            buyerID <- IO {
              decodeField[String](orderJson, "buyer_id")
            }

            // ======================= MODIFICATION START =======================
            items <- IO {
              // 1. First, decode the "items" field as a String.
              val itemsJsonString = decodeField[String](orderJson, "items")

              // 2. Then, parse that string into the List of tuples.
              // NOTE: This assumes you are using a library like Circe.
              // Adjust `decode` to your specific JSON library if it's different.
              decode[List[OrderItem]](itemsJsonString) match {
                case Right(itemList) => itemList
                case Left(error) => throw new RuntimeException(s"Failed to parse items JSON string: $error")
              }
            }
            // ======================== MODIFICATION END ========================

            address <- IO {
              // 1. 同样，先把 address 字段解码成一个字符串
              val addressJsonString = decodeField[String](orderJson, "address")

              // 2. 然后，再把这个字符串解析成你想要的 Address 对象
              decode[Address](addressJsonString) match {
                case Right(addr) => addr
                case Left(error) => throw new RuntimeException(s"Failed to parse address JSON string: $error")
              }
            }
            deliveryFee <- IO {
              decodeField[Double](orderJson, "delivery_fee")
            }
            totalPrice <- IO {
              decodeField[Double](orderJson, "total_price")
            }
            riderID <- IO {
              decodeField[Option[String]](orderJson, "rider_id")
            }
            status <- IO {
              decodeField[OrderStatus](orderJson, "status")
            }

            order <- IO {
              Order(
                orderID = orderID,
                buyerID = buyerID,
                items = items,
                address = address,
                deliveryFee = deliveryFee,
                totalPrice = totalPrice,
                riderID = riderID,
                status = status
              )
            }
          } yield order
        }

        _ <- IO(logger.info(s"Successfully retrieved ${orders.length} orders for user ${userID}"))

      } yield orders
    }

  /**
   * 从数据库获取所有售后记录
   */
  def getAllAftersalesInfo()(using pc: PlanContext): IO[List[AfterSalesResponse]] = {
    // 1. 手动创建一个解码器，定义所有转换规则
    val afterSalesResponseDecoder: Decoder[AfterSalesResponse] = (c: HCursor) => for {
      // c.downField("JSON字段名").as[Scala类型]
      aftersalesId <- c.downField("aftersalesID").as[String]
      orderId <- c.downField("orderID").as[String]
      buyerId <- c.downField("buyerID").as[String]
      buyerFeedback <- c.downField("buyerFeedback").as[String]
      sellerFeedback <- c.downField("sellerFeedback").as[Option[String]] // <-- 使用 Option[String] 来解码
      status <- c.downField("status").as[AfterSalesStatus] // 假设 AfterSalesStatus 有自己的解码器
    } yield AfterSalesResponse(
      aftersales_id = aftersalesId,
      order_id = orderId,
      buyer_id = buyerId,
      buyer_feedback = buyerFeedback,
      seller_feedback = sellerFeedback,
      status = status
    )

    // 2. 在查询数据库后使用这个解码器
    readDBRows(s"""SELECT * FROM "${schemaName}"."aftersales_table" ORDER BY aftersales_id DESC""", List())
      .flatMap { jsonList =>
        jsonList.traverse { json =>
          // 明确地传入我们创建的解码器
          IO.fromEither(json.as(afterSalesResponseDecoder))
        }
      }
  }

  /**
   * 根据【订单ID】从数据库获取对应的售后记录
   *
   * @param orderId 要查询的订单ID
   * @param pc      PlanContext，用于数据库操作（隐式参数）
   * @return 返回一个IO操作，其中包含一个AfterSalesResponse的列表。如果找不到，则列表为空。
   */
  def getAftersalesInfoByOrderId(orderId: String)(using pc: PlanContext): IO[List[AfterSalesResponse]] = {
    // 1. Decoder 保持不变
    val afterSalesResponseDecoder: Decoder[AfterSalesResponse] = (c: HCursor) => for {
      aftersalesId   <- c.downField("aftersalesID").as[String] // <-- FIX: Changed back to camelCase
      dbOrderId      <- c.downField("orderID").as[String]      // <-- FIX: Changed back to camelCase
      buyerId        <- c.downField("buyerID").as[String]      // <-- FIX: Changed back to camelCase
      buyerFeedback  <- c.downField("buyerFeedback").as[String]// <-- FIX: Changed back to camelCase
      sellerFeedback <- c.downField("sellerFeedback").as[Option[String]] // <-- FIX: Changed back to camelCase
      status <- c.downField("status").as[AfterSalesStatus]
    } yield AfterSalesResponse(
      aftersales_id = aftersalesId,
      order_id = dbOrderId,
      buyer_id = buyerId,
      buyer_feedback = buyerFeedback,
      seller_feedback = sellerFeedback,
      status = status
    )

    // 2. 修改 SQL 查询语句，将 WHERE "orderID" = ? 改为 WHERE "order_id" = ?
    //    同时，为了保持一致，将 "aftersalesID" 改为 "aftersales_id"
    val sqlQuery = s"""SELECT * FROM "${schemaName}"."aftersales_table" WHERE "order_id" = ? ORDER BY "aftersales_id" DESC""" // <-- 修改点 6

    // 参数传递逻辑保持不变
    readDBRows(sqlQuery, List(SqlParameter("string", orderId)))
      .flatMap { jsonList =>
        jsonList.traverse { json =>
          IO.fromEither(json.as(afterSalesResponseDecoder))
        }
      }
  }

  /**
   * 更新指定订单ID的售后信息。
   * 这是一个简化的更新操作，仅设置卖家反馈和新的售后状态。
   *
   * @param orderID         要更新的售后记录所屬的订单ID
   * @param seller_feedback 卖家填写的反馈信息
   * @param newStatus       新的售后状态
   * @param pc              PlanContext，提供隱式的上下文（不直接使用）
   * @return 返回一个IO操作，成功时包含一个成功消息字符串
   */
  def updateAfterSalesInfo(
                            orderID: String,
                            seller_feedback: String,
                            newStatus: AfterSalesStatus
                          )(using PlanContext): IO[String] = {
    // 正確的寫法：直接使用在物件級別定義的 schemaName 變數
    val aftersalesTable = s""""${schemaName}"."aftersales_table""""

    // 准备 SQL UPDATE 语句
    val sql = s"UPDATE $aftersalesTable SET seller_feedback = ?, status = ? WHERE order_id = ?"

    // 准备参数列表，顺序必须与 SQL 语句中的 '?' 对应
    val params = List(
      SqlParameter("String", seller_feedback),
      SqlParameter("String", newStatus.toString), // 假设 AfterSalesStatus.toString 返回数据库可接受的字符串
      SqlParameter("String", orderID)
    )

    for {
      _ <- IO(logger.info(s"準備更新訂單ID ${orderID} 的售後信息..."))
      _ <- IO(logger.info(s"執行的SQL: $sql"))

      // 调用通用的数据库写操作函数
      _ <- writeDB(sql, params)

      _ <- IO(logger.info(s"訂單ID ${orderID} 的售後信息已成功更新。"))
    } yield "售后信息更新成功"
  }

}

