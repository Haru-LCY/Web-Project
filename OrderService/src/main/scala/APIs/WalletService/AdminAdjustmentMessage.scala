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
 * AdminAdjustmentMessage
 * desc: 管理员调整用户钱包余额
 * @param userToken: String (管理员token，用于验证管理员权限)
 * @param targetUserID: String (被调整余额的用户ID)
 * @param amount: Double (调整金额，正数为增加，负数为减少)
 * @return TransactionResponse (交易响应)
 */

case class AdminAdjustmentMessage(
                                   userToken: String,
                                   targetUserID: String,
                                   amount: Double
                                 ) extends API[TransactionResponse](WalletServiceCode)

case object AdminAdjustmentMessage {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AdminAdjustmentMessage] = deriveEncoder
  private val circeDecoder: Decoder[AdminAdjustmentMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AdminAdjustmentMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AdminAdjustmentMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AdminAdjustmentMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given adminAdjustmentMessageEncoder: Encoder[AdminAdjustmentMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given adminAdjustmentMessageDecoder: Decoder[AdminAdjustmentMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }

}
