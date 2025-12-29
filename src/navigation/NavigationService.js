import {
  CommonActions,
  createNavigationContainerRef,
  StackActions,
} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export const isReady = () => navigationRef.isReady();

let pendingAction = null;

export const navigate = (name, params) => {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
};

export const replace = (name, params) => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.replace(name, params));
  }
};

export const reset = (routes, index = 0) => {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index,
        routes,
      }),
    );
  }
};

export function flushPendingNavigation() {
  if (pendingAction && navigationRef.isReady()) {
    navigationRef.navigate(pendingAction.name, pendingAction.params);
    pendingAction = null;
  }
}
