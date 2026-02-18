package APIs.WalletService

import Common.API.API
import Global.ServiceCenter.WalletServiceCode
import Objects.WalletService.TransactionResponse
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

/**
 * DeliveryFeePayoutMessage
 * desc: 向骑手支付配送费
 * @param userToken: String (商家token，用于验证商家权限)
 * @param riderID: String (骑手用户ID)
 * @param orderID: String (订单ID)
 * @param amount: Double (配送费金额，正数)
 * @return TransactionResponse (交易响应)
 */

case class DeliveryFeePayoutMessage(
//                                     userToken: String,
                                     riderID: String,
                                     orderID: String,
                                     amount: Double
                                   ) extends API[TransactionResponse](WalletServiceCode)

case object DeliveryFeePayoutMessage {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[DeliveryFeePayoutMessage] = deriveEncoder
  private val circeDecoder: Decoder[DeliveryFeePayoutMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[DeliveryFeePayoutMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[DeliveryFeePayoutMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[DeliveryFeePayoutMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given deliveryFeePayoutMessageEncoder: Encoder[DeliveryFeePayoutMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given deliveryFeePayoutMessageDecoder: Decoder[DeliveryFeePayoutMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }

}
