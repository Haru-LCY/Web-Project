package Global

object ServiceCenter {
  val projectName: String = "onlyuser"
  val dbManagerServiceCode = "A000001"
  val tongWenDBServiceCode = "A000002"
  val tongWenServiceCode = "A000003"

  val CakeServiceCode = "A000010"
  val UserServiceCode = "A000011"
  val OrderServiceCode = "A000012"
  val WalletServiceCode = "A000013"

  val fullNameMap: Map[String, String] = Map(
    tongWenDBServiceCode -> "DB-Manager(DB-Manager)",
    tongWenServiceCode -> "Tong-Wen(Tong-Wen)",
    CakeServiceCode -> "CakeService(CakeService)",
    UserServiceCode -> "UserService(UserService)",
    OrderServiceCode -> "OrderService(OrderService)",
    WalletServiceCode -> "WalletService(WalletService)"
  )

  def serviceName(serviceCode: String): String = {
    fullNameMap(serviceCode).toLowerCase
  }
}
