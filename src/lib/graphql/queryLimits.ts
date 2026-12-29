import { GraphQLError, type ValidationRule } from 'graphql';

export function maxFieldCountRule(maximum: number): ValidationRule {
  return (context) => {
    let fieldCount = 0;
    let reported = false;
    return {
      Field(node) {
        fieldCount += 1;
        if (!reported && fieldCount > maximum) {
          reported = true;
          context.reportError(new GraphQLError('Query exceeds the maximum field count.', {
            nodes: node,
            extensions: { code: 'QUERY_TOO_COMPLEX' },
          }));
        }
      },
    };
  };
}
