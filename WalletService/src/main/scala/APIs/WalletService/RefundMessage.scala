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
 * RefundMessage
 * desc: 退款到钱包，用于订单退款
 * @param userToken: String (用户token)
 * @param orderID: String (订单ID)
 * @param amount: Double (退款金额，正数)
 * @return TransactionResponse (交易响应)
 */

case class RefundMessage(
                          userToken: String,
                          orderID: String,
                          amount: Double
                        ) extends API[TransactionResponse](WalletServiceCode)

case object RefundMessage {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[RefundMessage] = deriveEncoder
  private val circeDecoder: Decoder[RefundMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[RefundMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[RefundMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[RefundMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given refundMessageEncoder: Encoder[RefundMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given refundMessageDecoder: Decoder[RefundMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }

}
