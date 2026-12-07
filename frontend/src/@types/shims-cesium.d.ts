import type CesiumLibs from '@/libs/cesium/cesium-libs'
import type ImageryLayerCoordinateTransform from '@/libs/cesium/libs/imagery-layer-coordinate-transform/ImageryLayerCoordinateTransform'

declare module 'cesium' {
  interface ImageryLayer {
    name: string
    uuid: string
    coordinateTransform?: ImageryLayerCoordinateTransform | null
  }

  interface Viewer {
    pe?: CesiumLibs
  }

  interface Model {
    name: string
    uuid: string
    _PriManagFlag: string
  }

  interface Cesium3DTileset {
    name: string
    uuid: string
    _PriManagFlag: string
  }
}
