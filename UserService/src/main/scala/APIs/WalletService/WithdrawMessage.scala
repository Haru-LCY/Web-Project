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
 * WithdrawMessage
 * desc: 提现，从钱包中提现到用户账户
 * @param userToken: String (用户token)
 * @param amount: Double (提现金额，正数)
 * @return TransactionResponse (交易响应)
 */

case class WithdrawMessage(
                            userToken: String,
                            amount: Double
                          ) extends API[TransactionResponse](WalletServiceCode)

case object WithdrawMessage {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[WithdrawMessage] = deriveEncoder
  private val circeDecoder: Decoder[WithdrawMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[WithdrawMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[WithdrawMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[WithdrawMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given withdrawMessageEncoder: Encoder[WithdrawMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given withdrawMessageDecoder: Decoder[WithdrawMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }

}
