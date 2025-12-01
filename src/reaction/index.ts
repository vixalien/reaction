import Reconciler from "react-reconciler";

const hostConfig = {};

const render = (jsx, root) => {
  const reconciler = Reconciler(hostConfig);
  const container = reconciler.createContainer(root, false, false);

  reconciler.updateContainer(jsx, container);
};
