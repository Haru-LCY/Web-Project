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
import Objects.OrderService.Order

/**
 * GetOrderInfoMessage
 * desc: 根据订单ID查询单个订单的完整信息，需要验证用户权限
 * @param userToken: String (用户身份的唯一标识符，用于验证访问权限)
 * @param orderID: String (订单的唯一标识符)
 * @return orderData: Order (完整的订单信息，包括买家、商品、地址、状态等数据)
 */
case class GetOrderInfoMessage(
  userToken: String,
  orderID: String
) extends API[Order](OrderServiceCode)

case object GetOrderInfoMessage {
  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}
  
  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[GetOrderInfoMessage] = deriveEncoder
  private val circeDecoder: Decoder[GetOrderInfoMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[GetOrderInfoMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[GetOrderInfoMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[GetOrderInfoMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }
  
  // Circe + Jackson 兜底的 Encoder
  given getOrderInfoMessageEncoder: Encoder[GetOrderInfoMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }
  
  // Circe + Jackson 兜底的 Decoder
  given getOrderInfoMessageDecoder: Decoder[GetOrderInfoMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }
}
