-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 11-02-2026 a las 21:50:16
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `tasks_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `lists`
--

CREATE TABLE `lists` (
  `id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `lists`
--

INSERT INTO `lists` (`id`, `name`) VALUES
('list-1762378024', 'COTIZACIONES Y REQUERIMIENTOS'),
('list-1762434947', 'INSTALACIONES Y CAMBIOS'),
('list-1762435891', 'PRÉSTAMOS'),
('list-1762806594', 'PROCESOS URGENTES'),
('list-1762863990', 'CONSUMIBLES Y REPUESTOS');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tasks`
--

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `list_id` varchar(50) NOT NULL,
  `order` int(11) DEFAULT 0,
  `text` text NOT NULL,
  `priority` tinyint(4) DEFAULT 1,
  `completed` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tasks`
--

INSERT INTO `tasks` (`id`, `list_id`, `order`, `text`, `priority`, `completed`, `created_at`) VALUES
(17, 'list-1762378024', 0, '1 disco duro servidor 10 o 12 TB', 3, 0, '2025-11-05 21:27:58'),
(18, 'list-1762378024', 0, '7 proyectores - Primaria, música, coordinación acádemica', 3, 0, '2025-11-05 21:28:33'),
(19, 'list-1762378024', 0, '7 computadores completas - Administrativos', 3, 0, '2025-11-05 21:29:12'),
(20, 'list-1762378024', 0, '40 UPS - Sala de cómputo y administrativos', 3, 0, '2025-11-05 21:29:37'),
(21, 'list-1762378024', 0, 'Parlantes de marca - Creative o Rclip', 1, 0, '2025-11-05 21:30:11'),
(25, 'list-1762378024', 0, '1 extensión de corriente - Nivel inicial', 3, 0, '2025-11-05 21:31:37'),
(45, 'list-1762863990', 0, 'Cable HDMI a HDMI 5mts KUMO UHD 4K/2K - primaria y secundaria', 3, 0, '2025-11-11 15:30:33'),
(50, 'list-1762863990', 0, 'Ugreen adaptador acoplador HDMI - HEMBRA/HEMBRA', 3, 0, '2025-11-11 15:31:16'),
(56, 'list-1762378024', 0, '1 impresora B/N - Contabilidad (libretas)', 1, 0, '2025-11-11 15:32:34'),
(57, 'list-1762378024', 0, '3 switches 8 puertos metálico Tp-Link', 1, 0, '2025-11-11 15:33:39'),
(87, 'list-1762863990', 0, 'Canaleta con adhesivo 20x12mm', 2, 0, '2025-11-19 15:49:16'),
(126, 'list-1762806594', 0, 'ROBÓTICA - Laptops formateos - Creación de sub usuario Alumno Robótica (Recoger)', 2, 0, '2025-12-23 19:33:50'),
(127, 'list-1762806594', 0, 'MANTENIMIENTO IP CAMBIO - Toda la red', 2, 0, '2025-12-23 19:34:45'),
(129, 'list-1762806594', 0, 'PROYECTORES - Recojo PRIMARIA y mantenimiento (Etiquetar) En proceso', 3, 0, '2025-12-23 19:36:52'),
(132, 'list-1762863990', 0, 'Cinta doble contacto - para exterior', 2, 0, '2026-01-06 15:54:09'),
(134, 'list-1762806594', 0, 'PÁGINA WEB - Krowed - Paduamun (En proceso)', 2, 0, '2026-01-23 12:29:13'),
(136, 'list-1762806594', 0, 'INFORME DE ESTADO - Parlantes, proyectores, cables, canaletas (por aula)', 3, 0, '2026-02-10 14:39:09'),
(137, 'list-1762863990', 0, 'Cinta aislante negra', 1, 0, '2026-02-11 16:57:51'),
(138, 'list-1762863990', 0, 'Cintillos de amarre 15cm - Negro', 1, 0, '2026-02-11 16:58:10'),
(139, 'list-1762378024', 0, '1 impresora COLOR - Psicología', 1, 0, '2026-02-11 16:59:48'),
(140, 'list-1762863990', 0, 'Pilas AAA - Duracell', 1, 0, '2026-02-11 17:02:06'),
(141, 'list-1762863990', 0, 'Pilas AA - Duracell', 1, 0, '2026-02-11 17:02:24'),
(142, 'list-1762378024', 0, '2 Router Wifi 6/7 - Tp-Link', 1, 0, '2026-02-11 17:02:57');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `lists`
--
ALTER TABLE `lists`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `list_id` (`list_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=143;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `lists` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
