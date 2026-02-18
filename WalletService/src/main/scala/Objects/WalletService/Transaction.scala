package Objects.WalletService


import io.circe.{Decoder, Encoder, Json}
import io.circe.generic.semiauto.{deriveDecoder, deriveEncoder}
import io.circe.syntax.*
import io.circe.parser.*
import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

import com.fasterxml.jackson.core.`type`.TypeReference
import Common.Serialize.JacksonSerializeUtils

import scala.util.Try

import org.joda.time.DateTime
import java.util.UUID

/**
 * Transaction
 * desc: 交易信息，包括交易的ID、交易金额、交易类型
 * @param transactionID: String (交易的ID)
 * @param userID: String (用户的ID)
 * @param orderID: Option[String] (订单的ID)
 * @param amount: Double (交易金额)
 * @param transactionType: TransactionType (交易列表)
 * @param timeStamp: DateTime (时间戳)
 */

case class Transaction(
                   transactionID: String,
                   userID: String,
                   orderID: String,
                   amount: Double,
                   transactionType: TransactionType,
                   timeStamp: DateTime
                 ){

  //process class code 预留标志位，不要删除


}


case object Transaction{


  import Common.Serialize.CustomColumnTypes.{decodeDateTime,encodeDateTime}

  // Circe 默认的 Encoder 和 Decoder
  private val circeEncoder: Encoder[Transaction] = deriveEncoder
  private val circeDecoder: Decoder[Transaction] = deriveDecoder

  // Jackson 对应的 Encoder 和 Decoder
  private val jacksonEncoder: Encoder[Transaction] = Encoder.instance { currentObj =>
    Json.fromString(JacksonSerializeUtils.serialize(currentObj))
  }

  private val jacksonDecoder: Decoder[Transaction] = Decoder.instance { cursor =>
    try { Right(JacksonSerializeUtils.deserialize(cursor.value.noSpaces, new TypeReference[Transaction]() {})) }
    catch { case e: Throwable => Left(io.circe.DecodingFailure(e.getMessage, cursor.history)) }
  }

  // Circe + Jackson 兜底的 Encoder
  given userEncoder: Encoder[Transaction] = Encoder.instance { config =>
    Try(circeEncoder(config)).getOrElse(jacksonEncoder(config))
  }

  // Circe + Jackson 兜底的 Decoder
  given userDecoder: Decoder[Transaction] = Decoder.instance { cursor =>
    circeDecoder.tryDecode(cursor).orElse(jacksonDecoder.tryDecode(cursor))
  }



  //process object code 预留标志位，不要删除


}

