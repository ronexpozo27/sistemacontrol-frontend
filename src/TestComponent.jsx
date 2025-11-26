import { Box, Text, Button } from '@chakra-ui/react'

function TestComponent() {
  return (
    <Box p={8} bg="blue.500">
      <Text color="white" fontSize="2xl">
        Chakra UI funciona!
      </Text>
      <Button colorScheme="green" mt={4}>
        Test Button
      </Button>
    </Box>
  )
}

export default TestComponent
