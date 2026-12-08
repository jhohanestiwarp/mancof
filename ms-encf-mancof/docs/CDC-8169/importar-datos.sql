-- En base datos NCF del servidor SRVMCSQQLD (version produccion)
SELECT
[idNCF]
,[tipoIdentificacion]
,[identificacion]
,[nombre]
,[direccion]
,[fechaDocumento]
,[fechaVencimiento]
,[Descripcion_Tipo_Comprobante]
,[concepto]
,[nota]
,[itbis]
,[NcfPadre]
,[numeroComprobante]
,[importeComprobante]
,[periodo]
  FROM [NCF].[dbo].[vNcfGenerados]
  where fechaDocumento between '2024-01-01' and '2024-06-30'
-- Exportar estos datos a la tabla cf de la base datos del ms-encf-mancof
