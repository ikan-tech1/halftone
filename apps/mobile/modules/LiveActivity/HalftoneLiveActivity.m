/**
 * RCT bridge registration for HalftoneLiveActivity Swift module.
 * The Objective-C file is required for React Native's bridge macro system.
 */
#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(HalftoneLiveActivity, NSObject)

RCT_EXTERN_METHOD(isSupported)

RCT_EXTERN_METHOD(startActivity:(NSDictionary *)payload
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(updateActivity:(NSString *)activityId
                  payload:(NSDictionary *)payload
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(endActivity:(NSString *)activityId
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

@end
