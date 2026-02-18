package APIs.OrderService

import Common.API.API
import Global.ServiceCenter.OrderServiceCode

import io.circe.{Decoder, Encoder, Json}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.syntax.*
import io.circe.parser.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

import com.fasterxml.jackson.core.`type`.TypeReference
import Common.Serialize.JacksonSerializeUtils

import scala.util.Try

import org.joda.time.DateTime
import java.util.UUID
import Objects.OrderService.{Order, OrderStatus}

/**
 * GetOrdersListMessage
 * desc: 获取订单列表，支持基于用户角色的筛选和排序
 * @param userToken: String (用户身份验证token)
 * @param statuses: Option[List[OrderStatus]] (可选的订单状态筛选列表)
 * @param fromDate: Option[DateTime] (可选的开始日期筛选)
 * @param toDate: Option[DateTime] (可选的结束日期筛选)
 * @param sortBy: Option[String] (排序字段，默认为order_id)
 * @param sortOrder: Option[String] (排序顺序，默认为DESC)
 * @return orders: List[Order] (符合条件的订单列表)
 */

case class GetOrdersListMessage(
  userToken: String,
  statuses: Option[List[OrderStatus]] = None,
  fromDate: Option[DateTime] = None,
  toDate: Option[DateTime] = None,
  sortBy: Option[String] = Some("order_id"),
  sortOrder: Option[String] = Some("DESC")
) extends API[List[Order]](OrderServiceCode)

case object GetOrdersListMessage{
    
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[GetOrdersListMessage] = deriveEncoder
  private val circeDecoder: Decoder[GetOrdersListMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[GetOrdersListMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[GetOrdersListMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[GetOrdersListMessage]() {})) } 
    catch { case e: Exception => Left(io.circe.DecodingFailure(e.getMessage, List.empty)) }
  }

  given getOrdersListMessageEncoder: Encoder[GetOrdersListMessage] = Encoder.instance { config =>
    jacksonEncoder(config)
  }

  given getOrdersListMessageDecoder: Decoder[GetOrdersListMessage] = Decoder.instance { cursor =>
    jacksonDecoder(cursor)
  }
}
