package Objects.UserService

import com.fasterxml.jackson.databind.annotation.{JsonDeserialize, JsonSerialize}
import com.fasterxml.jackson.core.{JsonGenerator, JsonParser}
import com.fasterxml.jackson.databind.{DeserializationContext, JsonDeserializer, JsonSerializer, SerializerProvider}
import io.circe.{Decoder, Encoder}

@JsonSerialize(`using` = classOf[AddressRegionSerializer])
@JsonDeserialize(`using` = classOf[AddressRegionDeserializer])
enum AddressRegion(val desc: String):

  override def toString: String = this.desc

  case RegionA extends AddressRegion("A区") // A区
  case RegionB extends AddressRegion("B区") // B区
  case RegionC extends AddressRegion("C区") // C区


object AddressRegion:
  given encode: Encoder[AddressRegion] = Encoder.encodeString.contramap[AddressRegion](toString)

  given decode: Decoder[AddressRegion] = Decoder.decodeString.emap(fromStringEither)

  def fromString(s: String):AddressRegion  = s match
    case "A区" => RegionA
    case "B区" => RegionB
    case "C区" => RegionC
    case _ => throw Exception(s"Unknown AddressRegion: $s")

  def fromStringEither(s: String):Either[String, AddressRegion]  = s match
    case "A区" => Right(RegionA)
    case "B区" => Right(RegionB)
    case "C区" => Right(RegionC)
    case _ => Left(s"Unknown AddressRegion: $s")

  def toString(t: AddressRegion): String = t match
    case RegionA => "A区"
    case RegionB => "B区"
    case RegionC => "C区"


// Jackson 序列化器
class AddressRegionSerializer extends JsonSerializer[AddressRegion] {
  override def serialize(value: AddressRegion, gen: JsonGenerator, serializers: SerializerProvider): Unit = {
    gen.writeString(AddressRegion.toString(value)) // 直接写出字符串
  }
}

// Jackson 反序列化器
class AddressRegionDeserializer extends JsonDeserializer[AddressRegion] {
  override def deserialize(p: JsonParser, ctxt: DeserializationContext): AddressRegion = {
    AddressRegion.fromString(p.getText)
  }
}

