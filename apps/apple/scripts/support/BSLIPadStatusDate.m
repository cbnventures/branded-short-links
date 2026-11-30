// --------------------------------------------------------------------------------
// The MIT License (MIT)
//
// Copyright (c) 2014 Shiny Development
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
// --------------------------------------------------------------------------------
//
// This screenshot-only helper is derived from SimulatorStatusMagic's iOS 17+
// status-bar override. It is injected only into Simulator SpringBoard and is
// never linked into Branded Short Links or a release product.

#import <UIKit/UIKit.h>
#include <dispatch/dispatch.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

enum {
  BSLTimeStatusBarItem = 0,
  BSLDateStatusBarItem = 1,
  BSLCellularSignalStatusBarItem = 4,
  BSLMainBatteryStatusBarItem = 12,
  BSLBatteryDetailStatusBarItem = 13,
};

typedef struct {
  bool itemIsEnabled[46];
  char timeString[64];
  char shortTimeString[64];
  char dateString[256];
  int gsmSignalStrengthRaw;
  int secondaryGsmSignalStrengthRaw;
  int gsmSignalStrengthBars;
  int secondaryGsmSignalStrengthBars;
  char serviceString[100];
  char secondaryServiceString[100];
  char serviceCrossfadeString[100];
  char secondaryServiceCrossfadeString[100];
  char serviceImages[2][100];
  char operatorDirectory[1024];
  unsigned int serviceContentType;
  unsigned int secondaryServiceContentType;
  unsigned int cellLowDataModeActive : 1;
  unsigned int secondaryCellLowDataModeActive : 1;
  int wifiSignalStrengthRaw;
  int wifiSignalStrengthBars;
  unsigned int wifiLowDataModeActive : 1;
  unsigned int dataNetworkType;
  unsigned int secondaryDataNetworkType;
  int batteryCapacity;
  unsigned int batteryState;
  char batteryDetailString[150];
  int bluetoothBatteryCapacity;
  int thermalColor;
  unsigned int thermalSunlightMode : 1;
  unsigned int slowActivity : 1;
  unsigned int syncActivity : 1;
  char activityDisplayId[256];
  unsigned int bluetoothConnected : 1;
  unsigned int displayRawGSMSignal : 1;
  unsigned int displayRawWifiSignal : 1;
  unsigned int locationIconType : 1;
  unsigned int voiceControlIconType : 2;
  unsigned int quietModeInactive : 1;
  unsigned int tetheringConnectionCount;
  unsigned int batterySaverModeActive : 1;
  unsigned int deviceIsRTL : 1;
  unsigned int lock : 1;
  char breadcrumbTitle[256];
  char breadcrumbSecondaryTitle[256];
  char personName[100];
  unsigned int electronicTollCollectionAvailable : 1;
  unsigned int radarAvailable : 1;
  unsigned int wifiLinkWarning : 1;
  unsigned int wifiSearching : 1;
  double backgroundActivityDisplayStartDate;
  unsigned int shouldShowEmergencyOnlyStatus : 1;
  unsigned int secondaryCellularConfigured : 1;
  char primaryServiceBadgeString[100];
  char secondaryServiceBadgeString[100];
  char quietModeImage[256];
  char quietModeName[256];
  unsigned int extra1 : 1;
} BSLStatusBarRawData;

typedef struct {
  bool overrideItemIsEnabled[46];
  unsigned int overrideTimeString : 1;
  unsigned int overrideDateString : 1;
  unsigned int overrideGsmSignalStrengthRaw : 1;
  unsigned int overrideSecondaryGsmSignalStrengthRaw : 1;
  unsigned int overrideGsmSignalStrengthBars : 1;
  unsigned int overrideSecondaryGsmSignalStrengthBars : 1;
  unsigned int overrideServiceString : 1;
  unsigned int overrideSecondaryServiceString : 1;
  unsigned int overrideServiceImages : 2;
  unsigned int overrideOperatorDirectory : 1;
  unsigned int overrideServiceContentType : 1;
  unsigned int overrideSecondaryServiceContentType : 1;
  unsigned int overrideWifiSignalStrengthRaw : 1;
  unsigned int overrideWifiSignalStrengthBars : 1;
  unsigned int overrideDataNetworkType : 1;
  unsigned int overrideSecondaryDataNetworkType : 1;
  unsigned int disallowsCellularDataNetworkTypes : 1;
  unsigned int overrideBatteryCapacity : 1;
  unsigned int overrideBatteryState : 1;
  unsigned int overrideBatteryDetailString : 1;
  unsigned int overrideBluetoothBatteryCapacity : 1;
  unsigned int overrideThermalColor : 1;
  unsigned int overrideSlowActivity : 1;
  unsigned int overrideActivityDisplayId : 1;
  unsigned int overrideBluetoothConnected : 1;
  unsigned int overrideBreadcrumb : 1;
  unsigned int overrideLock;
  unsigned int overrideDisplayRawGSMSignal : 1;
  unsigned int overrideDisplayRawWifiSignal : 1;
  unsigned int overridePersonName : 1;
  unsigned int overrideWifiLinkWarning : 1;
  unsigned int overrideSecondaryCellularConfigured : 1;
  unsigned int overridePrimaryServiceBadgeString : 1;
  unsigned int overrideSecondaryServiceBadgeString : 1;
  unsigned int overrideQuietModeImage : 1;
  unsigned int overrideQuietModeName : 1;
  unsigned int overrideExtra1 : 1;
  BSLStatusBarRawData values;
} BSLStatusBarOverrideData;

@interface UIStatusBarServer : NSObject
+ (void)postStatusBarOverrideData:(BSLStatusBarOverrideData *)data;
+ (void)permanentizeStatusBarOverrideData;
+ (BSLStatusBarOverrideData *)getStatusBarOverrideData;
@end

static void BSLCopyEnvironmentStatusText(
    char *destination,
    size_t capacity,
    const char *variableName,
    const char *fallbackValue
) {
  const char *textValue = getenv(variableName);
  if (textValue == NULL || textValue[0] == '\0') {
    textValue = fallbackValue;
  }
  strlcpy(destination, textValue, capacity);
}

static void BSLApplyIPadScreenshotStatus(void) {
  BSLStatusBarOverrideData *overrides = [UIStatusBarServer getStatusBarOverrideData];
  BSLCopyEnvironmentStatusText(
      overrides->values.timeString,
      sizeof(overrides->values.timeString),
      "BSL_STATUS_BAR_TIME",
      "9:41 AM"
  );
  BSLCopyEnvironmentStatusText(
      overrides->values.dateString,
      sizeof(overrides->values.dateString),
      "BSL_STATUS_BAR_DATE",
      "Tue Jan 9"
  );
  overrides->overrideItemIsEnabled[BSLTimeStatusBarItem] = 1;
  overrides->values.itemIsEnabled[BSLTimeStatusBarItem] = 1;
  overrides->overrideTimeString = 1;
  overrides->overrideDateString = 1;
  overrides->overrideItemIsEnabled[BSLDateStatusBarItem] = 1;
  overrides->values.itemIsEnabled[BSLDateStatusBarItem] = 1;

  overrides->overrideItemIsEnabled[BSLCellularSignalStatusBarItem] = 1;
  overrides->values.itemIsEnabled[BSLCellularSignalStatusBarItem] = 1;
  overrides->overrideGsmSignalStrengthBars = 1;
  overrides->values.gsmSignalStrengthBars = 4;

  overrides->overrideWifiSignalStrengthBars = 1;
  overrides->values.wifiSignalStrengthBars = 3;

  overrides->overrideItemIsEnabled[BSLMainBatteryStatusBarItem] = 1;
  overrides->values.itemIsEnabled[BSLMainBatteryStatusBarItem] = 1;
  overrides->overrideBatteryCapacity = 1;
  overrides->values.batteryCapacity = 100;
  overrides->overrideBatteryState = 1;
  overrides->values.batteryState = 0;

  overrides->overrideItemIsEnabled[BSLBatteryDetailStatusBarItem] = 1;
  overrides->values.itemIsEnabled[BSLBatteryDetailStatusBarItem] = 0;
  overrides->overrideBatteryDetailString = 1;
  overrides->values.batteryDetailString[0] = '\0';

  [UIStatusBarServer postStatusBarOverrideData:overrides];
  [UIStatusBarServer permanentizeStatusBarOverrideData];
}

__attribute__((constructor))
static void BSLPrepareIPadScreenshotStatus(void) {
  BSLApplyIPadScreenshotStatus();

  const int64_t reapplyDelays[] = {2, 8, 15};
  for (size_t delayIndex = 0;
       delayIndex < sizeof(reapplyDelays) / sizeof(reapplyDelays[0]);
       delayIndex++) {
    dispatch_after(
        dispatch_time(DISPATCH_TIME_NOW, reapplyDelays[delayIndex] * NSEC_PER_SEC),
        dispatch_get_main_queue(),
        ^{
          BSLApplyIPadScreenshotStatus();
        }
    );
  }
}
