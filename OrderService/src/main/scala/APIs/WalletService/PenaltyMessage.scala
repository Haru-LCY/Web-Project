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
 * PenaltyMessage
 * desc: 对用户进行违约扣款
 * @param userToken: String (管理员token，用于验证管理员权限)
 * @param targetUserID: String (被扣款的用户ID)
 * @param amount: Double (扣款金额，正数)
 * @return TransactionResponse (交易响应)
 */

case class PenaltyMessage(
                           userToken: String,
                           targetUserID: String,
                           amount: Double
                         ) extends API[TransactionResponse](WalletServiceCode)

case object PenaltyMessage {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[PenaltyMessage] = deriveEncoder
  private val circeDecoder: Decoder[PenaltyMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[PenaltyMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[PenaltyMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[PenaltyMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given penaltyMessageEncoder: Encoder[PenaltyMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given penaltyMessageDecoder: Decoder[PenaltyMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }

}
