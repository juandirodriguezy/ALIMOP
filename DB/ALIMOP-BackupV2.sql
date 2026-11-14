CREATE DATABASE  IF NOT EXISTS `alimop` /*!40100 DEFAULT CHARACTER SET utf8mb3 */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `alimop`;
-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: alimop
-- ------------------------------------------------------
-- Server version	9.3.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `alimentos`
--

DROP TABLE IF EXISTS `alimentos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alimentos` (
  `idAlimento` int NOT NULL AUTO_INCREMENT,
  `tipoAlimento` enum('Proteina','Verdura','Fruta','Grano','Enlatado','Lacteo','Bebida','Otros') DEFAULT NULL,
  `nombre` varchar(45) DEFAULT NULL,
  `fechaVencimiento` date DEFAULT NULL,
  `fechaProduccion` date DEFAULT NULL,
  `ValorUnidad` int DEFAULT NULL,
  `cantidad` int DEFAULT NULL,
  `idCalificacionAlimento` int NOT NULL,
  `idFacturaVenta` int DEFAULT NULL,
  PRIMARY KEY (`idAlimento`),
  KEY `fk_alimento_calificacionAlimento1_idx` (`idCalificacionAlimento`),
  KEY `fk_alimento_facturaVenta1_idx` (`idFacturaVenta`),
  CONSTRAINT `fk_alimento_calificacionAlimento` FOREIGN KEY (`idCalificacionAlimento`) REFERENCES `calificacionalimento` (`idCalificacionAlimento`) ON DELETE CASCADE,
  CONSTRAINT `fk_alimentoFacturaVenta` FOREIGN KEY (`idFacturaVenta`) REFERENCES `facturaventa` (`idFacturaVenta`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alimentos`
--

LOCK TABLES `alimentos` WRITE;
/*!40000 ALTER TABLE `alimentos` DISABLE KEYS */;
INSERT INTO `alimentos` VALUES (1,'Proteina','Pechuga de pollo','2025-06-15','2024-09-16',18900,4,1,1),(2,'Fruta','Platano maduro','2025-04-19','2025-04-01',3780,5,2,2),(3,'Bebida','Gaterorade 550ml','2024-02-10','2023-03-26',3620,5,3,3),(4,'Otros','Todo Rico BBQ 45g','2024-05-12','2024-02-10',2800,6,4,4),(5,'Otros','Miel 350g','2025-01-30','2020-08-01',9950,2,5,5),(6,'Otros','Chocolatina Jet 12g','2025-02-13','2024-10-06',950,12,6,6),(7,'Lacteo','Leche Entera 1L','2024-10-19','2024-10-11',4000,6,7,7),(8,'Grano','Arroz 1kg','2025-01-15','2023-07-26',4850,3,8,8),(9,'Enlatado','Duraznos en almibar 820g','2025-11-02','2022-10-29',10650,1,9,9),(10,'Verdura','Pepino 500g','2024-08-20','2024-08-14',1000,4,10,10),(16,'Proteina','Costilla de cerdo','2026-06-01',NULL,20000,4,3,NULL),(18,'Proteina','Carne','2026-05-30',NULL,20000,1,3,NULL);
/*!40000 ALTER TABLE `alimentos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `asignacionalimento`
--

DROP TABLE IF EXISTS `asignacionalimento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `asignacionalimento` (
  `idAsignacionAlimento` int NOT NULL AUTO_INCREMENT,
  `idProveedor` int NOT NULL,
  `idAlimento` int NOT NULL,
  PRIMARY KEY (`idAsignacionAlimento`,`idProveedor`,`idAlimento`),
  KEY `fk_proveedor_has_alimento_alimento1_idx` (`idAlimento`),
  KEY `fk_proveedor_has_alimento_proveedor1_idx` (`idProveedor`),
  CONSTRAINT `fk_proveedor_has_alimento_alimento` FOREIGN KEY (`idAlimento`) REFERENCES `alimentos` (`idAlimento`) ON DELETE CASCADE,
  CONSTRAINT `fk_proveedor_has_alimento_proveedor1` FOREIGN KEY (`idProveedor`) REFERENCES `proveedor` (`idProveedor`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `asignacionalimento`
--

LOCK TABLES `asignacionalimento` WRITE;
/*!40000 ALTER TABLE `asignacionalimento` DISABLE KEYS */;
INSERT INTO `asignacionalimento` VALUES (1,1,1),(2,2,2),(3,3,3),(4,4,4),(5,5,5),(6,6,6),(7,7,7),(8,8,8),(9,9,9),(10,10,10),(13,21,16),(15,1,18);
/*!40000 ALTER TABLE `asignacionalimento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `calificacionalimento`
--

DROP TABLE IF EXISTS `calificacionalimento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calificacionalimento` (
  `idCalificacionAlimento` int NOT NULL,
  `ClaseAlimento` enum('Natural','Procesado') DEFAULT NULL,
  `Nivel` enum('Prioritario','Moderado','Pasivo') DEFAULT NULL,
  `Manipulacion` enum('SI','NO') DEFAULT NULL,
  `TipoManipulacion` enum('Delicado','Normal','Duro') DEFAULT NULL,
  `Conservacion` enum('Frio','Calor','Ambiente') DEFAULT NULL,
  PRIMARY KEY (`idCalificacionAlimento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calificacionalimento`
--

LOCK TABLES `calificacionalimento` WRITE;
/*!40000 ALTER TABLE `calificacionalimento` DISABLE KEYS */;
INSERT INTO `calificacionalimento` VALUES (1,'Natural','Prioritario','SI','Normal','Frio'),(2,'Procesado','Pasivo','NO','Duro','Ambiente'),(3,'Natural','Moderado','NO','Normal','Frio'),(4,'Procesado','Pasivo','SI','Duro','Ambiente'),(5,'Natural','Prioritario','SI','Delicado','Calor'),(6,'Procesado','Moderado','NO','Duro','Ambiente'),(7,'Natural','Moderado','SI','Delicado','Frio'),(8,'Natural','Prioritario','NO','Normal','Ambiente'),(9,'Procesado','Pasivo','NO','Normal','Ambiente'),(10,'Procesado','Pasivo','SI','Delicado','Ambiente');
/*!40000 ALTER TABLE `calificacionalimento` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cliente`
--

DROP TABLE IF EXISTS `cliente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cliente` (
  `idCliente` int NOT NULL AUTO_INCREMENT,
  `correo` varchar(100) DEFAULT NULL,
  `contrasena` varbinary(255) DEFAULT NULL,
  `nombreUsuario` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`idCliente`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cliente`
--

LOCK TABLES `cliente` WRITE;
/*!40000 ALTER TABLE `cliente` DISABLE KEYS */;
INSERT INTO `cliente` VALUES (1,'jaimeCaromero0@hotmail.com',_binary '¨A®◊ç˛¶óKFEy°\Óp','jaimeC0'),(2,'EIglesiasS@gmail.com',_binary '\ﬁ:áybwb∏°J´)ãµV','elisaG'),(3,'RRislas21@yahoo.com',_binary 'iÛ\‘\‹(-ı?TüS$πk¶v','rislas21'),(4,'EstebaApuentes@outlook.com',_binary 'Æ\Ì1+\Í!`¿:ÚÅ\Ô=ù∞','estebAp'),(5,'AliciaFlorezP@gmail.com',_binary 'Ø4\«j.VºyMûÜ^','aliFP'),(6,'JhonFranRuiz@outlook.com',_binary 'c∑™xzÄy†ÜŒøö§>É','jFranR'),(7,'lcastillom@yahoo.com',_binary 'hg≠>jÚ2\nÃÖ4ãÖΩ{','lcastillo'),(8,'patiCostag20@gamil.com',_binary 'ì¢HOÅô\ﬁÔºÇÒb\ÔÛ•','patiC20'),(9,'Elizabethceju@hotmail.com',_binary '\ËlÛàû≤XD\À4_WáÚ\„','eliceju'),(10,'AlbertocFerreira@gmail.com',_binary '¸ˇKÄ⁄ë&n•µ»Ü\Ÿ)í','alFerreira'),(21,'santi1@yahoo.com',_binary '6IO˙ªI˜¨Dá\‚YK[\Îu','Santiago'),(22,'juandi@gmail.com',_binary '\”Z5a|U&}ÒÉîP˘)','Juan Diego'),(23,'maria@empresa.com',_binary 'ÀÉap6r8gÑÙ!ë}\Ê','Maria');
/*!40000 ALTER TABLE `cliente` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `facturaventa`
--

DROP TABLE IF EXISTS `facturaventa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `facturaventa` (
  `idFacturaVenta` int NOT NULL,
  `Fecha` datetime DEFAULT NULL,
  `ValorTotal` int DEFAULT NULL,
  `Iva` varchar(20) DEFAULT NULL,
  `Descuento` varchar(20) DEFAULT NULL,
  `idCliente` int NOT NULL,
  `idPago` int NOT NULL,
  PRIMARY KEY (`idFacturaVenta`),
  KEY `fk_facturaVenta_cliente1_idx` (`idCliente`),
  KEY `fk_facturaVenta_pago1_idx` (`idPago`),
  CONSTRAINT `fk_facturaVentaCliente` FOREIGN KEY (`idCliente`) REFERENCES `cliente` (`idCliente`),
  CONSTRAINT `fk_facturaVentaPago` FOREIGN KEY (`idPago`) REFERENCES `pago` (`idPago`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `facturaventa`
--

LOCK TABLES `facturaventa` WRITE;
/*!40000 ALTER TABLE `facturaventa` DISABLE KEYS */;
INSERT INTO `facturaventa` VALUES (1,'2020-01-09 17:03:43',75600,'19%','10%',1,1),(2,'2024-01-06 19:15:45',18900,'19%','30%',2,2),(3,'2022-07-08 14:57:17',18100,'19%','25%',3,3),(4,'2020-09-30 13:16:12',16800,'19%','11%',4,4),(5,'2022-07-17 06:49:56',19900,'19%','16%',5,5),(6,'2021-03-01 12:43:15',11400,'19%','35%',6,6),(7,'2020-06-12 13:48:33',24000,'19%','13%',7,7),(8,'2023-01-01 11:49:46',14550,'19%','24%',8,8),(9,'2021-12-07 07:42:57',10650,'19%','27%',9,9),(10,'2019-12-23 17:46:43',4000,'19%','17%',10,10);
/*!40000 ALTER TABLE `facturaventa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pago`
--

DROP TABLE IF EXISTS `pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pago` (
  `idPago` int NOT NULL,
  `ValorPago` int DEFAULT NULL,
  `MetodoPago` enum('Efectivo','Credito') DEFAULT NULL,
  `EntidadBancaria` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`idPago`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pago`
--

LOCK TABLES `pago` WRITE;
/*!40000 ALTER TABLE `pago` DISABLE KEYS */;
INSERT INTO `pago` VALUES (1,53600,'Credito','Bancolombia'),(2,154900,'Efectivo','Banco Davivienda'),(3,219800,'Efectivo','Banco BBVA'),(4,21000,'Credito','Banco Popular'),(5,49510,'Credito','Banco de Occidente'),(6,67450,'Credito','Banco Citybank'),(7,252968,'Efectivo','Banco de Bogota'),(8,217988,'Efectivo','Banco AV Villas'),(9,186010,'Credito','Banco Falabella'),(10,123136,'Efectivo','Banco Pichincha');
/*!40000 ALTER TABLE `pago` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pqr`
--

DROP TABLE IF EXISTS `pqr`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pqr` (
  `idPQR` int NOT NULL,
  `Calificacion` enum('Excelente','Bueno','Regular','Malo') DEFAULT NULL,
  `Fecha` date DEFAULT NULL,
  `Descripcion` text,
  `idCliente` int NOT NULL,
  PRIMARY KEY (`idPQR`),
  KEY `fk_pqr_cliente1_idx` (`idCliente`),
  CONSTRAINT `fk_pqrCliente` FOREIGN KEY (`idCliente`) REFERENCES `cliente` (`idCliente`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pqr`
--

LOCK TABLES `pqr` WRITE;
/*!40000 ALTER TABLE `pqr` DISABLE KEYS */;
INSERT INTO `pqr` VALUES (1,'Regular','2021-12-02','¬øCuando suele haber oferta sobre las verduras?',1),(2,'Excelente','2024-05-09','Tienen los productos en excelentes condiciones.',2),(3,'Bueno','2021-12-04','Los precios aqui son buenos',3),(4,'Bueno','2021-10-03','El domicilio llego bastente rapido.',4),(5,'Malo','2018-07-04','Mal servicio a los clientes',5),(6,'Regular','2021-07-24','¬øEl local hasta que horas esta abierto?',6),(7,'Regular','2022-06-22','Algunos precios son un poco altos',7),(8,'Malo','2019-02-03','No hay suficiente del producto que busco',8),(9,'Excelente','2018-07-18','Excelente servicio, fueron muy amables',9),(10,'Excelente','2023-11-24','La tienda esta en perfectas condiciones',10);
/*!40000 ALTER TABLE `pqr` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `promociones`
--

DROP TABLE IF EXISTS `promociones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `promociones` (
  `idPromociones` int NOT NULL,
  `Fecha` date DEFAULT NULL,
  `Hora` time DEFAULT NULL,
  `Descuento` varchar(20) DEFAULT NULL,
  `PrecioFinal` int DEFAULT NULL,
  `idAlimento` int NOT NULL,
  PRIMARY KEY (`idPromociones`),
  KEY `fk_promociones_alimento_idx` (`idAlimento`),
  CONSTRAINT `fk_promocionesAlimento` FOREIGN KEY (`idAlimento`) REFERENCES `alimentos` (`idAlimento`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `promociones`
--

LOCK TABLES `promociones` WRITE;
/*!40000 ALTER TABLE `promociones` DISABLE KEYS */;
INSERT INTO `promociones` VALUES (1,'2024-04-18','11:08:52','10%',17010,1),(2,'2023-04-23','16:34:59','35%',2457,2),(3,'2022-07-03','08:05:09','0%',3620,3),(4,'2024-01-29','08:02:53','0%',2800,4),(5,'2022-02-25','08:41:24','0%',9950,5),(6,'2020-03-20','09:41:48','0%',950,6),(7,'2019-03-09','09:30:06','18%',3280,7),(8,'2020-03-19','09:00:48','0%',4850,8),(9,'2019-09-19','11:26:44','0%',10650,9),(10,'2023-12-17','20:07:03','30%',700,10);
/*!40000 ALTER TABLE `promociones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proveedor`
--

DROP TABLE IF EXISTS `proveedor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proveedor` (
  `idProveedor` int NOT NULL AUTO_INCREMENT,
  `nombreProveedor` varchar(50) DEFAULT NULL,
  `correo` varchar(50) DEFAULT NULL,
  `contrasena` varbinary(255) DEFAULT NULL,
  `nombreEstablecimiento` varchar(45) DEFAULT NULL,
  `direccion` varchar(100) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`idProveedor`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proveedor`
--

LOCK TABLES `proveedor` WRITE;
/*!40000 ALTER TABLE `proveedor` DISABLE KEYS */;
INSERT INTO `proveedor` VALUES (1,'Cecilia Casta√±eda Velandia','cecilia.castaneda@empresa.com',_binary 'jZΩ±)\ﬂ\Ó£Ùá.l\Âä','La Esquinita Viva','Calle 64c #14-c40','3104564389'),(2,'Andres Castillo Garcia','andres.castillo@empresa.com',_binary 'Ná!--˛\Î:º\‰éA)∑','El Rinc√≥n del Tr√©bol','Carrera 7 #20-b34','3124576754'),(3,'Maria Leon Rojas','maria.leon@empresa.com',_binary '(}™◊∞v˙~{q†\Ï9','Casa Auroral','Carrera 9 #14-24','3137744087'),(4,'Jesus Casas Yepez','jesus.casas@empresa.com',_binary 'å>=-\◊ÿÉôíÛ5˝\”\‚','Mercadito Andante','Calle 125 #20-18','3157578512'),(5,'Gabriel Romero Hernandez','gabriel.romero@empresa.com',_binary '\ÕkYcA\∆m*ÙZ?˙ì\∆Y','Tienda Bruma Clara','Calle 100b #10-22','3218608448'),(6,'Carlos Rodriguez Castro','carlos.rodriguez@empresa.com',_binary '20ê∂æ)adä\¬˝k¶<','El Portalito Urbano','Calle 54bis #12-c30','3186268821'),(7,'Mariana Espitia Gomez','mariana.espitia@empresa.com',_binary '¢`ß*iSÖr©\nÛ\'åè','Sabores del Callej√≥n','Carrera 8 #10-14','3112004996'),(8,'Paula Garzon Cardona','paula.garzon@empresa.com',_binary '£\…≠ö\„\·g\"q7\⁄˙jˇ','Luz y Madera','Calle 122 #16-b32','3157448056'),(9,'Jose Cardoso Ibanez','jose.cardoso@empresa.com',_binary '†wXî\»H\‘.∂L≤ùH“ñí','El Nido Comercial','Calle 125 #20-16','3176578510'),(10,'Catalina Benavidez Gonzales','catalina.benavidez@empresa.com',_binary '/ÛáoŒ´\ZÒV\Êº∑\‡\"\À','La Ventana Verde','Carrera 5 #14-28','3143248003'),(21,'Juan Diego 2','juandi2@gmail.com',_binary '\”Z5a|U&}ÒÉîP˘)','EntrePues','Calle 54 #20-48','3216570089');
/*!40000 ALTER TABLE `proveedor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `reporte_alimentos_completo`
--

DROP TABLE IF EXISTS `reporte_alimentos_completo`;
/*!50001 DROP VIEW IF EXISTS `reporte_alimentos_completo`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `reporte_alimentos_completo` AS SELECT 
 1 AS `ID`,
 1 AS `Tipo_Alimento`,
 1 AS `Nombre_Producto`,
 1 AS `Fecha_Vencimiento`,
 1 AS `Fecha_Produccion`,
 1 AS `Valor_Unidad`,
 1 AS `Cantidad_Stock`,
 1 AS `Clase_Alimento`,
 1 AS `Nivel_Prioridad`,
 1 AS `Requiere_Manipulacion`,
 1 AS `Tipo_Manipulacion`,
 1 AS `Condicion_Conservacion`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `reporte_promociones`
--

DROP TABLE IF EXISTS `reporte_promociones`;
/*!50001 DROP VIEW IF EXISTS `reporte_promociones`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `reporte_promociones` AS SELECT 
 1 AS `ID`,
 1 AS `Nombre_Producto`,
 1 AS `Tipo_Alimento`,
 1 AS `Precio_Regular`,
 1 AS `Descuento_Aplicado`,
 1 AS `Precio_Promocional`,
 1 AS `Ahorro_por_Unidad`,
 1 AS `Fecha_Promocion`,
 1 AS `Stock_Disponible`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `reporte_vencimientos`
--

DROP TABLE IF EXISTS `reporte_vencimientos`;
/*!50001 DROP VIEW IF EXISTS `reporte_vencimientos`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `reporte_vencimientos` AS SELECT 
 1 AS `ID`,
 1 AS `Tipo_Alimento`,
 1 AS `Nombre_Producto`,
 1 AS `Fecha_Vencimiento`,
 1 AS `Dias_para_Vencer`,
 1 AS `Valor_Unidad`,
 1 AS `Cantidad_Stock`,
 1 AS `Estado_Vencimiento`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'alimop'
--

--
-- Dumping routines for database 'alimop'
--
/*!50003 DROP FUNCTION IF EXISTS `totalVentasCliente` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` FUNCTION `totalVentasCliente`(idCliente INT) RETURNS int
    DETERMINISTIC
BEGIN
    DECLARE total INT;
    
    SELECT SUM(ValorTotal) INTO total 
    FROM facturaVenta 
    WHERE facturaVenta.idCliente = idCliente;
    
    RETURN IFNULL(total, 0);
    
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `generarReporteVencimiento` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `generarReporteVencimiento`()
BEGIN
	DECLARE finLectura INT DEFAULT FALSE;
    DECLARE vIdAlimento INT;
    DECLARE vNombre VARCHAR(100);
    DECLARE vfechaVencimiento DATE;
    
    -- Cursor
    DECLARE cur CURSOR FOR
		SELECT idAlimento, Nombre, FechaVencimiento
        FROM alimento;
        
	-- HANDLER para cuando no hay m√°s filas
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET finLectura = TRUE;
    
    -- Creacion de una tabla tmeporal para almacenar los datos.
    DROP TEMPORARY TABLE reporteVencimiento;
    CREATE TEMPORARY TABLE reporteVencimiento(
    idAlimento INT,
    nombre VARCHAR (100),
    fechaVencimiento DATE 
    );
    
    -- Abrir el cursor 
    OPEN cur;
    leerAlimentos: LOOP
		FETCH cur INTO vIdAlimento, vNombre, vfechaVencimiento;
		IF finLectura THEN
			LEAVE leerAlimentos;
		END IF;
    
		-- Verificacion si el alimento vence en los proximos 14 dias 
		IF vfechaVencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 14 DAY) THEN
			INSERT INTO reporteVencimiento(idAlimento, nombre, fechaVencimiento)
			VALUES (vIdAlimento, vNombre, vfechaVencimiento);
		END IF;
	END LOOP;
    
    -- Cierre del cursor 
    CLOSE cur;
    
    -- Mostrar el resultado
    SELECT * FROM reporteVencimiento;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `generar_reporte_alimentos_completo` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `generar_reporte_alimentos_completo`()
BEGIN
    SELECT 
        a.idAlimento AS 'ID',
        a.TipoAlimento AS 'Tipo_Alimento',
        a.Nombre AS 'Nombre_Producto',
        DATE_FORMAT(a.FechaVencimiento, '%d/%m/%Y') AS 'Fecha_Vencimiento',
        DATE_FORMAT(a.FechaProduccion, '%d/%m/%Y') AS 'Fecha_Produccion',
        CONCAT('$', FORMAT(a.ValorUnidad, 0)) AS 'Valor_Unidad',
        a.Cantidad AS 'Cantidad_Stock',
        c.ClaseAlimento AS 'Clase_Alimento',
        c.Nivel AS 'Nivel_Prioridad',
        c.Manipulacion AS 'Requiere_Manipulacion',
        c.TipoManipulacion AS 'Tipo_Manipulacion',
        c.Conservacion AS 'Condicion_Conservacion'
    FROM alimentos a
    LEFT JOIN calificacionalimento c ON a.idCalificacionAlimento = c.idCalificacionAlimento
    ORDER BY a.FechaVencimiento ASC;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `generar_reporte_promociones` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `generar_reporte_promociones`()
BEGIN
    SELECT 
        a.idAlimento AS 'ID',
        a.Nombre AS 'Nombre_Producto',
        a.TipoAlimento AS 'Tipo_Alimento',
        CONCAT('$', FORMAT(a.ValorUnidad, 0)) AS 'Precio_Regular',
        p.Descuento AS 'Descuento_Aplicado',
        CONCAT('$', FORMAT(p.PrecioFinal, 0)) AS 'Precio_Promocional',
        CONCAT('$', FORMAT(a.ValorUnidad - p.PrecioFinal, 0)) AS 'Ahorro_por_Unidad',
        DATE_FORMAT(p.Fecha, '%d/%m/%Y') AS 'Fecha_Promocion',
        a.Cantidad AS 'Stock_Disponible'
    FROM alimentos a
    INNER JOIN promociones p ON a.idAlimento = p.idAlimento
    WHERE p.Fecha >= CURDATE() OR p.Fecha IS NULL
    ORDER BY (a.ValorUnidad - p.PrecioFinal) DESC;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `generar_reporte_stock_bajo` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `generar_reporte_stock_bajo`()
BEGIN
    SELECT 
        a.idAlimento AS 'ID',
        a.TipoAlimento AS 'Tipo_Alimento',
        a.Nombre AS 'Nombre_Producto',
        a.Cantidad AS 'Cantidad_Actual',
        CONCAT('$', FORMAT(a.ValorUnidad, 0)) AS 'Valor_Unidad',
        DATE_FORMAT(a.FechaVencimiento, '%d/%m/%Y') AS 'Fecha_Vencimiento',
        CASE 
            WHEN a.Cantidad <= 2 THEN 'STOCK CR√çTICO'
            WHEN a.Cantidad <= 5 THEN 'STOCK BAJO'
            ELSE 'STOCK SUFICIENTE'
        END AS 'Estado_Stock'
    FROM alimentos a
    WHERE a.Cantidad <= 5
    ORDER BY a.Cantidad ASC;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `generar_reporte_vencimientos` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `generar_reporte_vencimientos`()
BEGIN
    SELECT 
        a.idAlimento AS 'ID',
        a.TipoAlimento AS 'Tipo_Alimento',
        a.Nombre AS 'Nombre_Producto',
        DATE_FORMAT(a.FechaVencimiento, '%d/%m/%Y') AS 'Fecha_Vencimiento',
        DATEDIFF(a.FechaVencimiento, CURDATE()) AS 'Dias_para_Vencer',
        CONCAT('$', FORMAT(a.ValorUnidad, 0)) AS 'Valor_Unidad',
        a.Cantidad AS 'Cantidad_Stock',
        CASE 
            WHEN DATEDIFF(a.FechaVencimiento, CURDATE()) <= 7 THEN 'CR√çTICO'
            WHEN DATEDIFF(a.FechaVencimiento, CURDATE()) <= 30 THEN 'PR√ìXIMO'
            ELSE 'NORMAL'
        END AS 'Estado_Vencimiento'
    FROM alimentos a
    WHERE a.FechaVencimiento >= CURDATE()
    ORDER BY a.FechaVencimiento ASC;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Final view structure for view `reporte_alimentos_completo`
--

/*!50001 DROP VIEW IF EXISTS `reporte_alimentos_completo`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `reporte_alimentos_completo` AS select `a`.`idAlimento` AS `ID`,`a`.`tipoAlimento` AS `Tipo_Alimento`,`a`.`nombre` AS `Nombre_Producto`,date_format(`a`.`fechaVencimiento`,'%d/%m/%Y') AS `Fecha_Vencimiento`,date_format(`a`.`fechaProduccion`,'%d/%m/%Y') AS `Fecha_Produccion`,concat('$',format(`a`.`ValorUnidad`,0)) AS `Valor_Unidad`,`a`.`cantidad` AS `Cantidad_Stock`,`c`.`ClaseAlimento` AS `Clase_Alimento`,`c`.`Nivel` AS `Nivel_Prioridad`,`c`.`Manipulacion` AS `Requiere_Manipulacion`,`c`.`TipoManipulacion` AS `Tipo_Manipulacion`,`c`.`Conservacion` AS `Condicion_Conservacion` from (`alimentos` `a` left join `calificacionalimento` `c` on((`a`.`idCalificacionAlimento` = `c`.`idCalificacionAlimento`))) order by `a`.`fechaVencimiento` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `reporte_promociones`
--

/*!50001 DROP VIEW IF EXISTS `reporte_promociones`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `reporte_promociones` AS select `a`.`idAlimento` AS `ID`,`a`.`nombre` AS `Nombre_Producto`,`a`.`tipoAlimento` AS `Tipo_Alimento`,concat('$',format(`a`.`ValorUnidad`,0)) AS `Precio_Regular`,`p`.`Descuento` AS `Descuento_Aplicado`,concat('$',format(`p`.`PrecioFinal`,0)) AS `Precio_Promocional`,concat('$',format((`a`.`ValorUnidad` - `p`.`PrecioFinal`),0)) AS `Ahorro_por_Unidad`,date_format(`p`.`Fecha`,'%d/%m/%Y') AS `Fecha_Promocion`,`a`.`cantidad` AS `Stock_Disponible` from (`alimentos` `a` join `promociones` `p` on((`a`.`idAlimento` = `p`.`idAlimento`))) where ((`p`.`Fecha` >= curdate()) or (`p`.`Fecha` is null)) order by (`a`.`ValorUnidad` - `p`.`PrecioFinal`) desc */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `reporte_vencimientos`
--

/*!50001 DROP VIEW IF EXISTS `reporte_vencimientos`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `reporte_vencimientos` AS select `a`.`idAlimento` AS `ID`,`a`.`tipoAlimento` AS `Tipo_Alimento`,`a`.`nombre` AS `Nombre_Producto`,date_format(`a`.`fechaVencimiento`,'%d/%m/%Y') AS `Fecha_Vencimiento`,(to_days(`a`.`fechaVencimiento`) - to_days(curdate())) AS `Dias_para_Vencer`,concat('$',format(`a`.`ValorUnidad`,0)) AS `Valor_Unidad`,`a`.`cantidad` AS `Cantidad_Stock`,(case when ((to_days(`a`.`fechaVencimiento`) - to_days(curdate())) <= 7) then 'CR√çTICO' when ((to_days(`a`.`fechaVencimiento`) - to_days(curdate())) <= 30) then 'PR√ìXIMO' else 'NORMAL' end) AS `Estado_Vencimiento` from `alimentos` `a` where (`a`.`fechaVencimiento` >= curdate()) order by `a`.`fechaVencimiento` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-14 14:16:52
