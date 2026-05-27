import React from "react";
import { StyleSheet } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";

interface MarkerData {
  id: string;
  latitude: number;
  longitude: number;
  category: string;
  pinColor: string;
  onPress: () => void;
}

interface MapContainerProps {
  markers: MarkerData[];
}

export function MapContainer({ markers }: MapContainerProps) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      provider={PROVIDER_DEFAULT}
      initialRegion={{
        latitude: -5.8833,
        longitude: -35.1765,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      }}
    >
      {markers.map((m) => (
        <Marker
          key={m.id}
          coordinate={{ latitude: m.latitude, longitude: m.longitude }}
          onPress={m.onPress}
          pinColor={m.pinColor}
        />
      ))}
    </MapView>
  );
}
