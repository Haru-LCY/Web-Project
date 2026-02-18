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
import Objects.OrderService.OrderStatus
import Objects.UserService.Address
import Objects.OrderService.OrderResponse

/**
 * AddOrderMessage
 * desc: 下单并返回生成的订单ID。
 * @param userToken: String (买家token。)
 * @param items: List[(String, String, Double, Int)] (商品清单。)
 * @param address: Address (配送地址。)
 * @return orderResponse: orderResponse (下单成功后返回的订单ID。)
 */

case class AddOrderMessage(
                            userToken: String,
                            items: List[(String, String, Double, Int)],
                            address: Address,
                         ) extends API[OrderResponse](OrderServiceCode)



case object AddOrderMessage{

  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AddOrderMessage] = deriveEncoder
  private val circeDecoder: Decoder[AddOrderMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AddOrderMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AddOrderMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AddOrderMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given addOrderMessageEncoder: Encoder[AddOrderMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given addOrderMessageDecoder: Decoder[AddOrderMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

