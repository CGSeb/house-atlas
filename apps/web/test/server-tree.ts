import { cloneElement, isValidElement, type ReactNode } from 'react';

type AsyncComponent = (props: unknown) => Promise<ReactNode>;

function isAsyncComponent(type: unknown): type is AsyncComponent {
  return (
    typeof type === 'function' && type.constructor.name === 'AsyncFunction'
  );
}

function isTree(value: unknown): value is ReactNode {
  return isValidElement(value) || Array.isArray(value);
}

async function resolveProps(
  props: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const entries = await Promise.all(
    Object.entries(props).map(
      async ([name, value]): Promise<[string, unknown]> => [
        name,
        isTree(value) ? await resolveServerTree(value) : value,
      ],
    ),
  );
  return Object.fromEntries(entries);
}

export async function resolveServerTree(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) {
    return Promise.all(
      node.map((child: ReactNode) => resolveServerTree(child)),
    );
  }
  if (!isValidElement<Record<string, unknown>>(node)) return node;
  if (isAsyncComponent(node.type)) {
    return resolveServerTree(await node.type(node.props));
  }
  return cloneElement(node, await resolveProps(node.props));
}
