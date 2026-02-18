package APIs.WalletService

import Common.API.API
import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}
import Common.Serialize.JacksonSerializeUtils
import Global.ServiceCenter.WalletServiceCode
import Objects.WalletService.TransactionResponse
import com.fasterxml.jackson.core.`type`.TypeReference
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.parser.*
import io.circe.syntax.*
import io.circe.{Decoder, Encoder, Json}
import org.joda.time.DateTime

import java.util.UUID
import scala.util.Try

/**
 * AfterSalesMoneyMessage
 * desc: 向骑手支付配送费
 * @param userToken: String (商家token，用于验证商家权限)
 * @param riderID: String (骑手用户ID)
 * @param orderID: String (订单ID)
 * @param amount: Double (配送费金额，正数)
 * @return TransactionResponse (交易响应)
 */

case class AfterSalesMoneyMessage(
                                   userToken: String,
                                   orderID: String,
                                     riderID: String,
                                  buyerID: String,
                               rider_amount: Double,
                               buyer_amount:Double
                                   ) extends API[TransactionResponse](WalletServiceCode)

case object AfterSalesMoneyMessage {

  import Common.Serialize.CustomColumnTypes.{decodeDateTime, encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[AfterSalesMoneyMessage] = deriveEncoder
  private val circeDecoder: Decoder[AfterSalesMoneyMessage] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[AfterSalesMoneyMessage] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[AfterSalesMoneyMessage] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[AfterSalesMoneyMessage]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given AfterSalesMoneyMessageEncoder: Encoder[AfterSalesMoneyMessage] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given AfterSalesMoneyMessageDecoder: Decoder[AfterSalesMoneyMessage] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }

}
