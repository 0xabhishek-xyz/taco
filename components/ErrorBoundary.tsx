import { Component, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { tokens } from '@lib/theme/tokens';
import { log } from '@lib/utils/log';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Last-resort UI for uncaught React render errors. Renders a calm,
 * non-judgmental message in brand colors with a "try again" CTA.
 *
 * Once Sentry is wired (Day 7), the error is forwarded automatically
 * through log.error.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: { componentStack?: string }) {
    log.error('error boundary caught', error, { componentStack: info.componentStack });
  }

  reset = () => this.setState({ error: null });

  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: tokens.color.bg,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 22, color: tokens.color.ink }}>
          something broke
        </Text>
        <Text
          style={{
            fontFamily: 'Quicksand_500Medium',
            fontSize: 13,
            color: tokens.color.inkMid,
            textAlign: 'center',
            marginTop: 8,
            maxWidth: 320,
          }}
        >
          {error.message}
        </Text>
        <Pressable
          onPress={this.reset}
          style={{
            marginTop: 24,
            backgroundColor: tokens.color.orange,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 999,
          }}
        >
          <Text style={{ fontFamily: 'Quicksand_700Bold', color: 'white', fontSize: 14 }}>
            try again
          </Text>
        </Pressable>
      </View>
    );
  }
}
