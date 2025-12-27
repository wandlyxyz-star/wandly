"use client";

import { Box, HStack, VStack, Text, Icon, Image, Button, Link } from "@chakra-ui/react";
import { ExternalLink } from "lucide-react";
import { SidebarProps } from "@/types/navigation";
import { useNavigation } from "@/hooks/useNavigation";
import { Tooltip } from "@/components/ui/tooltip";
import { ConnectWalletButton } from "@/components/common/ConnectWalletButton";
import { useRef } from "react";

export const Sidebar = ({}: SidebarProps) => {
  const { mainItems, bottomItems, setActive } = useNavigation();
  const connectButtonRef = useRef<HTMLDivElement>(null);

  return (
    <Box
      className="sidebar"
      w="260px"
      bg="gray.950/30"
      m={5}
      p={6}
      borderRadius="20px"
      transition="all 0.3s ease"
      position="relative"
      display="flex"
      flexDirection="column"
      justifyContent="center"
      h="calc(100vh - 40px)"
      suppressHydrationWarning
      _before={{
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "20px",
        padding: "1px",
        background: "linear-gradient(90deg, rgba(255, 255, 255, 0.024) 0%, rgba(255, 255, 255, 0.08) 100%)",
        backgroundAttachment: "fixed",
        WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
        pointerEvents: "none",
      }}
    >
      {/* Logo Section */}
      <Box mb={8} textAlign="center" display="flex" justifyContent="center">
        <Box
          cursor="pointer"
          onClick={() => setActive("market")}
          transition="opacity 0.2s"
          _hover={{ opacity: 0.8 }}
          w="80%"
        >
          <Image
            src="/icons/brand/wandly_logo_backup.svg"
            alt="Wandly"
            width="100%"
            height="auto"
            objectFit="contain"
          />
        </Box>
      </Box>

      {/* Main Navigation */}
      <VStack align="center" gap={1} flex={1} minH={0} overflow="auto" w="full">
        {mainItems.map((item) => {
          const navigationItem = (
            <Box
              key={item.id}
              p={3}
              borderRadius="8px"
              bg={item.active ? "teal.500/15" : "transparent"}
              cursor={item.comingSoon ? "default" : "pointer"}
              _hover={
                item.comingSoon ? { bg: "gray.900/50" } : { bg: "teal.500/10" }
              }
              transition="all 0.2s"
              onClick={() => {
                if (!item.comingSoon) {
                  setActive(item.id);
                }
              }}
              filter={item.comingSoon ? "blur(3px)" : "none"}
              overflow="visible"
              w="full"
            >
              <HStack justify="space-between" w="full" overflow="visible">
                <HStack>
                  <Icon color={item.active ? "colorPalette.500" : "fg.muted"}>
                    <item.icon />
                  </Icon>
                  <Text
                    fontSize="sm"
                    color={item.active ? "fg" : "fg.muted"}
                    ml={2}
                    className="coconat-demi"
                  >
                    {item.label}
                  </Text>
                </HStack>
              </HStack>
            </Box>
          );

          return item.comingSoon ? (
            <Tooltip
              key={item.id}
              content="Coming Soon"
              positioning={{ placement: "top" }}
            >
              {navigationItem}
            </Tooltip>
          ) : (
            navigationItem
          );
        })}
      </VStack>

      {/* Bottom Items (Token, etc) */}
      <VStack align="center" gap={1} mb={3} w="full">
        {bottomItems.map((item) => {
          const navigationItem = (
            <Box
              key={item.id}
              p={3}
              borderRadius="8px"
              bg={item.active ? "teal.500/15" : "transparent"}
              cursor="pointer"
              onClick={() => setActive(item.id)}
              _hover={{ bg: item.active ? "teal.500/15" : "teal.500/10" }}
              transition="all 0.2s"
              w="full"
            >
              <HStack justify="flex-start">
                <Icon color={item.active ? "colorPalette.500" : "fg.muted"}>
                  <item.icon />
                </Icon>
                <Text
                  fontSize="sm"
                  color={item.active ? "fg" : "fg.muted"}
                  ml={2}
                  className="coconat-demi"
                >
                  {item.label}
                </Text>
              </HStack>
            </Box>
          );

          return item.comingSoon ? (
            <Tooltip
              key={item.id}
              content="Coming Soon"
              positioning={{ placement: "top" }}
            >
              {navigationItem}
            </Tooltip>
          ) : (
            navigationItem
          );
        })}

      </VStack>

      {/* Divider Line */}
      <Box
        h="2px"
        bg="gray.900"
        my={4}
      />

      {/* Connect Wallet Button */}
      <Box mb={3} mt={6} px={1} ref={connectButtonRef}>
        <ConnectWalletButton size="md" variant="solid" fullWidth />
      </Box>

      {/* Buy $WAND Button */}
      <Box mb={6} px={1}>
        <Link
          href="https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9"
          target="_blank"
          rel="noopener noreferrer"
          style={{ textDecoration: 'none', display: 'block', width: '100%' }}
        >
          <Button
            size="md"
            w="100%"
            bg="transparent"
            border="1px solid"
            borderColor="teal.600"
            color="teal.400"
            _hover={{ bg: "teal.600/20", borderColor: "teal.500" }}
            borderRadius="full"
            className="coconat-demi"
            gap={2}
          >
            <Text fontSize="sm">Buy $WAND</Text>
            <Icon size="sm">
              <ExternalLink size={14} />
            </Icon>
          </Button>
        </Link>
      </Box>

      {/* Social Links - Icons Only */}
      <HStack justify="center" gap={2} mb={4}>
              <Box
                as="a"
                // @ts-expect-error - Chakra Box as="a" typing issue
                href="https://x.com/wandly_xyz?utm_source=wandly&utm_medium=sidebar&utm_campaign=social_links"
                target="_blank"
                rel="noopener noreferrer"
                display="flex"
                alignItems="center"
                justifyContent="center"
                w="32px"
                h="32px"
                color="fg.muted"
                _hover={{ bg: "teal.500/20", color: "teal.500" }}
                borderRadius="6px"
                cursor="pointer"
                transition="all 0.2s"
                fontSize="16px"
              >
                <svg
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Box>

              <Box
                as="a"
                // @ts-expect-error - Chakra Box as="a" typing issue
                href="https://discord.gg/hMa3c4Kbux?utm_source=wandly&utm_medium=sidebar&utm_campaign=discord_community"
                target="_blank"
                rel="noopener noreferrer"
                display="flex"
                alignItems="center"
                justifyContent="center"
                w="32px"
                h="32px"
                color="fg.muted"
                _hover={{ bg: "teal.500/20", color: "teal.500" }}
                borderRadius="6px"
                cursor="pointer"
                transition="all 0.2s"
                fontSize="16px"
              >
                <svg
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </Box>

              <Box
                as="a"
                // @ts-expect-error - Chakra Box as="a" typing issue
                href="https://t.me/wandlyxyz?utm_source=wandly&utm_medium=sidebar&utm_campaign=telegram_channel"
                target="_blank"
                rel="noopener noreferrer"
                display="flex"
                alignItems="center"
                justifyContent="center"
                w="32px"
                h="32px"
                color="fg.muted"
                _hover={{ bg: "teal.500/20", color: "teal.500" }}
                borderRadius="6px"
                cursor="pointer"
                transition="all 0.2s"
                fontSize="16px"
              >
                <svg
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </Box>

              <Box
                as="a"
                // @ts-expect-error - Chakra Box as="a" typing issue
                href="https://zealy.io/cw/wandly/invite/xxAbN_hZlbDEdfyhfhdg9?utm_source=wandly&utm_medium=sidebar&utm_campaign=zealy_invite"
                target="_blank"
                rel="noopener noreferrer"
                display="flex"
                alignItems="center"
                justifyContent="center"
                w="32px"
                h="32px"
                color="fg.muted"
                _hover={{ bg: "teal.500/20", color: "teal.500" }}
                borderRadius="6px"
                cursor="pointer"
                transition="all 0.2s"
                fontSize="16px"
              >
                <svg
                  width="1em"
                  height="1em"
                  viewBox="0 0 133 133"
                  fill="none"
                >
                  <path fillRule="evenodd" clipRule="evenodd" d="M8.50948 14.6266L3.499 14.3611L3.47631 19.4213L3.47375 20.4764C3.47228 21.2977 3.4703 22.7163 3.46831 25.1061C3.46428 29.8855 3.46031 38.5527 3.46031 54.1061V56.1039L9.39708 62.0915C7.04637 63.5833 4.68461 65.0576 2.31196 66.5148L0.0186033 67.9232L0 101.28L27.3834 128.915L29.1816 129.033C62.7818 131.247 97.3384 128.791 129.715 117.526L132.938 116.405V76.3216L125.933 69.2573C127.127 68.069 128.318 66.871 129.5 65.6651L130.881 64.2555V62.2736C130.881 60.9055 130.885 53.7414 130.889 46.9159L130.898 31.611L102.694 3.16522L99.8864 4.11374C70.736 13.9623 39.4716 16.2658 8.50948 14.6266ZM101.405 8.68718L126.115 33.6077C126.115 33.6077 126.099 59.5339 126.099 62.2736C124.924 63.4716 123.74 64.6639 122.552 65.8466C121.414 66.9793 120.272 68.1041 119.131 69.2182L128.155 78.3193V112.966C96.5573 123.961 62.6786 126.407 29.493 124.22L4.7836 99.284L4.79953 70.634C7.50163 68.9748 10.1901 67.293 12.8647 65.5885C14.2448 64.7087 15.6209 63.8233 16.9936 62.9316L8.24277 54.1061C8.24277 37.5975 8.24731 28.8486 8.25151 24.2728C8.25525 20.2268 8.25877 19.4429 8.25877 19.4429C9.85131 19.5274 11.4455 19.6017 13.0405 19.6647C42.833 20.8473 73.0242 18.2761 101.405 8.68718Z" fill="currentColor" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M101.405 8.68707C71.5046 18.7894 39.5941 21.1026 8.25838 19.4429C8.25838 19.4429 8.24244 23.0011 8.24244 54.1061L16.993 62.9316C12.9611 65.5511 8.89571 68.1183 4.79914 70.634L4.7832 99.284L29.4924 124.22C62.6786 126.407 96.5568 123.961 128.155 112.966V78.3193L119.131 69.2182C121.462 66.9408 123.799 64.6191 126.099 62.2736C126.099 59.5339 126.114 33.6071 126.114 33.6071L101.405 8.68707ZM116.533 60.1034V46.2126L116.517 46.1961C94.9963 52.2575 73.4752 54.5565 51.954 54.5565C48.798 54.5565 45.6572 54.5083 42.5006 54.4119V69.782C45.689 69.8784 48.8615 69.9266 52.0499 69.9266C63.129 69.9266 74.2086 69.3157 85.2882 67.8846C69.8886 80.3772 54.4731 91.2935 39.0575 101.181V115.072C43.3617 115.249 47.6658 115.346 51.9699 115.346C74.1768 115.346 96.3832 112.886 118.606 106.391V91.0207C102.489 95.715 86.404 98.3033 70.3032 99.381C85.7023 87.8533 101.118 74.9268 116.533 60.1034Z" fill="rgba(17, 24, 28, 0.95)" />
                  <path d="M116.534 46.2126V60.1034C101.119 74.9267 85.7034 87.8533 70.3038 99.381C86.4045 98.3038 102.49 95.715 118.607 91.0207C118.607 96.1495 118.607 101.262 118.607 106.391C96.3843 112.886 74.1774 115.346 51.971 115.346C47.6669 115.346 43.3628 115.249 39.0581 115.073V101.181C54.4736 91.2941 69.8892 80.3772 85.2888 67.8852C74.2097 69.3157 63.1301 69.9266 52.0504 69.9266C48.8621 69.9266 45.6901 69.8784 42.5017 69.782C42.5017 64.6531 42.5017 59.5407 42.5017 54.4118C45.6578 54.5083 48.7985 54.5565 51.9551 54.5565C73.4763 54.5565 94.9975 52.2575 116.519 46.1961L116.534 46.2126Z" fill="currentColor" />
                </svg>
              </Box>

              <Box
                as="a"
                // @ts-expect-error - Chakra Box as="a" typing issue
                href="https://mirror.xyz/0x5bA89322c86c6fCe9a151E39fA26B3A9f6bCb023?utm_source=wandly&utm_medium=sidebar&utm_campaign=mirror_blog"
                target="_blank"
                rel="noopener noreferrer"
                display="flex"
                alignItems="center"
                justifyContent="center"
                w="32px"
                h="32px"
                color="fg.muted"
                _hover={{ bg: "teal.500/20", color: "teal.500" }}
                borderRadius="6px"
                cursor="pointer"
                transition="all 0.2s"
                fontSize="14px"
              >
                <svg
                  width="1em"
                  height="1em"
                  viewBox="0 0 19 24"
                  fill="currentColor"
                >
                  <path d="M18.6164 9.6C18.616 9.6 18.6155 9.59982 18.6152 9.59949C18.6149 9.59916 18.6147 9.59872 18.6147 9.59825C18.617 9.51258 18.6182 9.42662 18.6182 9.34051C18.6182 4.18196 14.4503 0 9.30909 0C4.16785 0 0 4.18182 0 9.34051C0 9.42676 0.00116364 9.51258 0.00349091 9.59825C0.00349091 9.59872 0.00330701 9.59916 0.00297968 9.59949C0.00265234 9.59982 0.00220838 9.6 0.00174545 9.6C0.00128253 9.6 0.000838568 9.60018 0.000511232 9.60051C0.000183896 9.60084 0 9.60128 0 9.60175L0 23.0919C0 23.5935 0.405236 24 0.905018 24H17.7132C18.2129 24 18.6182 23.5935 18.6182 23.0919V9.60175C18.6182 9.60128 18.618 9.60084 18.6177 9.60051C18.6173 9.60018 18.6169 9.6 18.6164 9.6Z" />
                </svg>
              </Box>
      </HStack>

      {/* Footer Copyright */}
      <Box mt={4} textAlign="center">
        <Text fontSize="xs" color="gray.800" className="coconat-regular-text">
          © 2025 Wandly - Your Prediction Wand
        </Text>
      </Box>
    </Box>
  );
};
