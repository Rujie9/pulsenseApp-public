import * as Health from "expo-health";

let hasPermission = false; // variable to store permission state

// Function to request permission only once
export async function requestStepPermission(): Promise<boolean> {
  if (hasPermission) return true;

  try {
    const isAvailable = await Health.isAvailableAsync();
    if (!isAvailable) {
      console.log("Health API not available on this device");
      return false;
    }

    const permissions = [Health.PermissionSteps];
    const granted = await Health.requestPermissionsAsync(permissions);
    hasPermission = granted;
    return granted;
  } catch (error) {
    console.error("Error requesting permission:", error);
    return false;
  }
}

// Function to get today's steps (assumes permission is already granted)
export async function getTodaySteps(): Promise<number | null> {
  if (!hasPermission) {
    console.warn("You do not have permission to access steps");
    return null;
  }

  try {
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const steps = await Health.getStepCountAsync(startOfDay, now);
    return steps;
  } catch (error) {
    console.error("Error getting steps:", error);
    return null;
  }
}
