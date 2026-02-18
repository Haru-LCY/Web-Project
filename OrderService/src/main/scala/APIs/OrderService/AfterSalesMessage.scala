package APIs.OrderService

import Common.API.API
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.Serialize.JacksonSerializeUtils
import Global.ServiceCenter.OrderServiceCode
import Objects.OrderService.{OrderResponse, OrderStatus}
import Objects.UserService.Address
import com.fasterxml.jackson.core.`type`.TypeReference
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.parser.*
import io.circe.syntax.*
import io.circe.{Decoder, Encoder, Json}
import org.joda.time.DateTime

import java.util.UUID
import scala.util.Try

/**
 * AfterSalesMessage
 * desc: 下单并返回生成的订单ID。
 * @param userToken: String (买家token。)
 * @param items: List[(String, String, Double, Int)] (商品清单。)
 * @param address: Address (配送地址。)
 * @return orderResponse: orderResponse (下单成功后返回的订单ID。)
 */

case class AfterSalesMessage(
                            userToken: String,
                            orderID: String,
                            buyerFeedback: String,
                         ) extends API[OrderResponse](OrderServiceCode)



case object AfterSalesMessage{

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AfterSalesMessage] = deriveEncoder
  private val circeDecoder: Decoder[AfterSalesMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AfterSalesMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AfterSalesMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AfterSalesMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given AfterSalesMessageEncoder: Encoder[AfterSalesMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given AfterSalesMessageDecoder: Decoder[AfterSalesMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

