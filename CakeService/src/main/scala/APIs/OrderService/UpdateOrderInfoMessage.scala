package APIs.OrderService

import Common.API.API
import Global.ServiceCenter.OrderServiceCode
import io.circe.{Decoder, Encoder, Json}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.syntax.*
import io.circe.parser.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import com.fasterxml.jackson.core.`type`.TypeReference
import Common.Serialize.JacksonSerializeUtils

import scala.util.Try
import org.joda.time.DateTime

import java.util.UUID
import Objects.OrderService.{OrderItem, OrderResponse, OrderStatus}
import Objects.UserService.Address

/**
 * UpdateOrderInfoMessage
 * desc: 下单并返回生成的订单ID。
 * @param userToken: String (买家token。)
 * @param items: List[(String, String, Double, Int)] (商品清单。)
 * @param address: Address (配送地址。)
 * @param status: OrderStatus (订单状态。)
 * @return orderResponse: orderResponse (下单成功后返回的订单ID。)
 */

case class UpdateOrderInfoMessage(
                            userToken: String,
                            items: List[OrderItem],
                            address: Address,
                            status: OrderStatus,
                          ) extends API[OrderResponse](OrderServiceCode)



case object UpdateOrderInfoMessage{

  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[UpdateOrderInfoMessage] = deriveEncoder
  private val circeDecoder: Decoder[UpdateOrderInfoMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[UpdateOrderInfoMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[UpdateOrderInfoMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[UpdateOrderInfoMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given updateOrderInfoMessageEncoder: Encoder[UpdateOrderInfoMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given updateOrderInfoMessage: Decoder[UpdateOrderInfoMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

