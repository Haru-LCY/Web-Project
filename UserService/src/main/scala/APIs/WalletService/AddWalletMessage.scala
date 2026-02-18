package APIs.WalletService

import Common.API.API
import Global.ServiceCenter.WalletServiceCode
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
import Objects.WalletService.WalletResponse

/**
 * AddWalletMessage
 * desc: 新建钱包并返回用户ID。
 * @param userID: String (用户ID。)
 * @return walletResponse: WalletResponse (钱包创建成功后返回的响应。)
 */

case class AddWalletMessage(
                            userID: String,
                          ) extends API[WalletResponse](WalletServiceCode)



case object AddWalletMessage{

  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AddWalletMessage] = deriveEncoder
  private val circeDecoder: Decoder[AddWalletMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AddWalletMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AddWalletMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AddWalletMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given AddWalletMessageEncoder: Encoder[AddWalletMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given AddWalletMessageDecoder: Decoder[AddWalletMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }


}

